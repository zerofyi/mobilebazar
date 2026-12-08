<?php

declare(strict_types=1);

namespace App\Services\Storefront;

use App\Models\Banner;
use App\Models\Brand;
use App\Models\Cart;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\Review;
use App\Models\StockReservation;
use App\Models\StockSnapshot;
use App\Models\StockUnit;
use App\Models\Store;
use App\Models\UserAddress;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * Serializers + catalog queries for the public storefront.
 *
 * Every array produced here matches the TypeScript contracts in
 * resources/js/types/{storefront,commerce,stores,reviews}.ts exactly —
 * the ported design pages consume these shapes.
 *
 * Availability rule (chain-wide): sum of stock_snapshots.available_quantity
 * over active stores, minus units held by live storefront reservations.
 * ERP stock is never written by this class.
 */
class StorefrontData
{
    /**
     * Public URL for a stored asset path (or an already-absolute URL).
     *
     * Deliberately the SAME conversion every ERP screen uses
     * (Product/Brand/Category/Banner controllers): media files live on
     * the `public` disk via the zerofyi/media package, which stores
     * relative paths, and Storage::disk('public')->url() turns them
     * into the canonical APP_URL-based address.
     */
    public function imageUrl(?string $path): ?string
    {
        if ($path === null || trim($path) === '') {
            return null;
        }
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }
        if (str_starts_with($path, '/storage/')) {
            return $path;
        }

        return Storage::disk('public')->url(ltrim($path, '/'));
    }

    /** Product image URL the way the ERP serves it: thumb first. */
    public function productImageUrl(?ProductImage $image): ?string
    {
        if ($image === null) {
            return null;
        }

        return $this->imageUrl($image->thumb_path ?: $image->asset_path);
    }

    // ------------------------------------------------------------------
    // Availability
    // ------------------------------------------------------------------

    /**
     * @param  array<int>  $variantIds
     * @return array<int, int> variant_id => units a storefront buyer can still claim
     */
    public function availabilityByVariant(array $variantIds): array
    {
        if ($variantIds === []) {
            return [];
        }

        $fromSnapshots = StockSnapshot::query()
            ->whereIn('product_variant_id', $variantIds)
            ->whereHas('store', fn ($q) => $q->where('is_active', true))
            ->groupBy('product_variant_id')
            ->selectRaw('product_variant_id, SUM(quantity_on_hand - quantity_reserved) as qty')
            ->pluck('qty', 'product_variant_id');

        $held = StockReservation::query()
            ->whereIn('product_variant_id', $variantIds)
            ->where('status', 'active')
            ->where('expires_at', '>', now())
            ->groupBy('product_variant_id')
            ->selectRaw('product_variant_id, SUM(quantity) as qty')
            ->pluck('qty', 'product_variant_id');

        $out = [];
        foreach ($variantIds as $id) {
            $out[$id] = max(0, (int) ($fromSnapshots[$id] ?? 0) - (int) ($held[$id] ?? 0));
        }

        return $out;
    }

    /**
     * First available used unit per variant (for condition / battery / IMEI
     * display), plus whether any new stock exists for the variant.
     *
     * @param  array<int>  $variantIds
     * @return array<int, array{used: ?array{imei: ?string, health: ?int}, has_new: bool, has_used: bool}>
     */
    public function unitSignalsByVariant(array $variantIds): array
    {
        if ($variantIds === []) {
            return [];
        }

        $units = StockUnit::query()
            ->whereIn('product_variant_id', $variantIds)
            ->where('status', 'available')
            ->where('is_saleable', true)
            ->get(['product_variant_id', 'imei1', 'device_condition', 'overall_health']);

        $out = [];
        foreach ($variantIds as $id) {
            $out[$id] = ['used' => null, 'has_new' => false, 'has_used' => false];
        }
        foreach ($units as $unit) {
            $isUsed = strtoupper((string) $unit->device_condition) !== 'NEW';
            if ($isUsed) {
                $out[$unit->product_variant_id]['has_used'] = true;
                if ($out[$unit->product_variant_id]['used'] === null) {
                    $out[$unit->product_variant_id]['used'] = [
                        'imei' => $unit->imei1,
                        'health' => $unit->overall_health !== null ? (int) $unit->overall_health : null,
                    ];
                }
            } else {
                $out[$unit->product_variant_id]['has_new'] = true;
            }
        }

        return $out;
    }

    // ------------------------------------------------------------------
    // Products
    // ------------------------------------------------------------------

    /**
     * Batch-serialize products into design Product cards.
     *
     * @param  iterable<Product>  $products  with brand, category, images, variants loaded
     * @return array<int, array<string, mixed>>
     */
    public function productCards(iterable $products): array
    {
        $products = collect($products);
        if ($products->isEmpty()) {
            return [];
        }

        $variantIds = $products->flatMap(fn (Product $p) => $p->variants->pluck('id'))->all();
        $availability = $this->availabilityByVariant($variantIds);
        $signals = $this->unitSignalsByVariant($variantIds);
        $ratings = $this->ratingsByProduct($products->pluck('id')->all());

        return $products->map(fn (Product $p) => $this->productCard($p, $availability, $signals, $ratings))->all();
    }

    public function productCard(Product $product, ?array $availability = null, ?array $signals = null, ?array $ratings = null): array
    {
        $variants = $product->variants->where('is_active', true)->values();
        if ($availability === null || $signals === null) {
            $ids = $variants->pluck('id')->all();
            $availability ??= $this->availabilityByVariant($ids);
            $signals ??= $this->unitSignalsByVariant($ids);
        }
        $ratings ??= $this->ratingsByProduct([$product->id]);

        // Representative variant: cheapest in-stock, else cheapest overall.
        $picked = $variants
            ->sortBy(fn (ProductVariant $v) => [($availability[$v->id] ?? 0) > 0 ? 0 : 1, (float) $v->selling_price])
            ->first();

        $price = $picked ? (float) $picked->selling_price : 0.0;
        $strike = $picked ? max((float) $picked->mrp, (float) $picked->compare_price) : 0.0;

        $signal = $picked ? ($signals[$picked->id] ?? null) : null;
        $condition = null;
        $battery = null;
        $imei = null;
        if ($signal !== null) {
            if ($signal['has_used'] && ! $signal['has_new']) {
                $condition = 'used';
                $battery = $signal['used']['health'] ?? null;
                $imei = $signal['used']['imei'] ?? null;
            } elseif ($signal['has_new'] && ! $signal['has_used']) {
                $condition = 'new';
            }
        }

        $image = $product->images->sortBy([['is_primary', 'desc'], ['sort_order', 'asc']])->first();

        return [
            'id' => $product->id,
            'name' => $product->name,
            'href' => '/p/'.$product->id,
            'price' => $price,
            'mrp' => $strike > $price ? $strike : null,
            'brand' => $product->brand?->name,
            'rating' => $ratings[$product->id]['avg'] ?? null,
            'reviews' => $ratings[$product->id]['count'] ?? 0,
            'image' => $this->productImageUrl($image),
            'condition' => $condition,
            'badge' => $product->is_best_seller ? 'best-seller' : ($product->is_trending ? 'trending' : null),
            'batteryHealth' => $battery,
            'category' => $product->category?->slug,
            'imei' => $imei,
        ];
    }

    /** @return array<int, array{avg: ?float, count: int}> */
    public function ratingsByProduct(array $productIds): array
    {
        if ($productIds === []) {
            return [];
        }

        $rows = Review::query()
            ->whereIn('product_id', $productIds)
            ->where('status', 'approved')
            ->groupBy('product_id')
            ->selectRaw('product_id, AVG(rating) as avg_rating, COUNT(*) as total')
            ->get();

        $out = [];
        foreach ($rows as $row) {
            $out[$row->product_id] = [
                'avg' => $row->avg_rating !== null ? round((float) $row->avg_rating, 1) : null,
                'count' => (int) $row->total,
            ];
        }

        return $out;
    }

    /** Full detail payload for /p/{id} (matches ProductDetail + page extras). */
    public function productDetail(Product $product): array
    {
        $product->loadMissing(['brand', 'category', 'images', 'variants.attributeValues.attribute', 'variants.images']);
        $card = $this->productCard($product);
        $variantIds = $product->variants->pluck('id')->all();
        $availability = $this->availabilityByVariant($variantIds);

        $images = $product->images
            ->sortBy([['is_primary', 'desc'], ['sort_order', 'asc']])
            ->map(fn ($img) => $this->productImageUrl($img))
            ->filter()
            ->values()
            ->all();
        foreach ($product->variants as $variant) {
            foreach ($variant->images->sortBy('sort_order') as $img) {
                $url = $this->productImageUrl($img);
                if ($url !== null && ! in_array($url, $images, true)) {
                    $images[] = $url;
                }
            }
        }

        $colors = [];
        $storage = [];
        $variantPayload = [];
        foreach ($product->variants->where('is_active', true) as $variant) {
            $attrs = [];
            foreach ($variant->attributeValues as $value) {
                $name = $value->attribute?->name ?? '';
                $attrs[$name] = $value->value;
                if (preg_match('/colou?r/i', $name) && ! in_array($value->value, $colors, true)) {
                    $colors[] = $value->value;
                }
                if (preg_match('/storage|rom|capacity/i', $name) && ! in_array($value->value, $storage, true)) {
                    $storage[] = $value->value;
                }
            }
            $variantPayload[] = [
                'id' => $variant->id,
                'name' => $variant->variant_name,
                'sku' => $variant->sku,
                'price' => (float) $variant->selling_price,
                'mrp' => max((float) $variant->mrp, (float) $variant->compare_price) > (float) $variant->selling_price
                    ? max((float) $variant->mrp, (float) $variant->compare_price)
                    : null,
                'stock' => $availability[$variant->id] ?? 0,
                'attributes' => $attrs,
            ];
        }

        $specGroups = [];
        $general = [];
        if ($product->brand) {
            $general[] = ['label' => 'Brand', 'value' => $product->brand->name];
        }
        if ($product->category) {
            $general[] = ['label' => 'Category', 'value' => $product->category->name];
        }
        $general[] = ['label' => 'Warranty', 'value' => $product->warranty_months.' months'];
        if ($product->hsn_code) {
            $general[] = ['label' => 'HSN', 'value' => $product->hsn_code];
        }
        $specGroups[] = ['title' => 'General', 'items' => $general];

        $attrItems = [];
        $seen = [];
        foreach ($product->variants as $variant) {
            foreach ($variant->attributeValues as $value) {
                $name = $value->attribute?->name ?? '';
                if ($name === '' || isset($seen[$name.$value->value])) {
                    continue;
                }
                $seen[$name.$value->value] = true;
                $attrItems[] = ['label' => $name, 'value' => $value->value];
            }
        }
        if ($attrItems !== []) {
            $specGroups[] = ['title' => 'Specifications', 'items' => $attrItems];
        }

        $totalStock = array_sum($availability);
        $usedUnit = StockUnit::query()
            ->whereIn('product_variant_id', $variantIds)
            ->where('status', 'available')
            ->where('is_saleable', true)
            ->whereRaw("UPPER(COALESCE(device_condition, '')) <> 'NEW'")
            ->orderByDesc('overall_health')
            ->first();

        return array_merge($card, [
            'categoryName' => $product->category?->name,
            'categoryHref' => $product->category ? '/products?category='.$product->category->slug : null,
            'images' => $images,
            'description' => $product->description,
            'highlights' => $product->short_description
                ? array_values(array_filter(array_map('trim', preg_split('/\r\n|\r|\n/', $product->short_description))))
                : [],
            'specs' => $specGroups,
            'colors' => $colors,
            'storage' => $storage,
            'grade' => $usedUnit?->device_condition,
            'warrantyText' => $product->warranty_months > 0
                ? $product->warranty_months.' months brand warranty'
                : null,
            'stock' => $totalStock,
            'variants' => $variantPayload,
            'isSerialized' => (bool) $product->is_serialized,
            'isReturnable' => (bool) $product->is_returnable,
        ]);
    }

    // ------------------------------------------------------------------
    // Categories / brands / banners
    // ------------------------------------------------------------------

    public function categoryCards(?Collection $categories = null): array
    {
        $categories ??= Category::query()->where('is_active', true)->whereNull('parent_id')
            ->orderBy('sort_order')->orderBy('name')->get();

        $counts = $this->availableProductCountsByCategory();

        return $categories->map(fn (Category $c) => [
            'id' => $c->id,
            'name' => $c->name,
            'href' => '/products?category='.$c->slug,
            'image' => $this->imageUrl($c->image_path),
            'productCount' => $counts[$c->id] ?? 0,
        ])->all();
    }

    /** @return array<int, int> category_id => products with availability > 0 */
    public function availableProductCountsByCategory(): array
    {
        $variantIdsByCategory = DB::table('products')
            ->join('product_variants', 'product_variants.product_id', '=', 'products.id')
            ->where('products.is_active', true)
            ->whereNull('products.deleted_at')
            ->where('product_variants.is_active', true)
            ->whereNull('product_variants.deleted_at')
            ->select('products.category_id', 'product_variants.id as variant_id')
            ->get();

        $availability = $this->availabilityByVariant($variantIdsByCategory->pluck('variant_id')->unique()->all());

        $availableVariants = collect($availability)->filter(fn ($q) => $q > 0)->keys();
        $productIdsByVariantCategory = $variantIdsByCategory
            ->filter(fn ($row) => $availableVariants->contains($row->variant_id))
            ->groupBy('category_id');

        $out = [];
        foreach ($productIdsByVariantCategory as $categoryId => $rows) {
            $out[$categoryId] = $rows->count();
        }

        return $out;
    }

    public function brandCards(?Collection $brands = null): array
    {
        $brands ??= Brand::query()->where('is_active', true)->orderBy('name')->get();

        return $brands->map(fn (Brand $b) => [
            'name' => $b->name,
            'href' => '/products?brand='.$b->slug,
            'logo' => $this->imageUrl($b->logo_path),
        ])->all();
    }

    public function heroSlides(): array
    {
        $now = now();

        $slides = Banner::query()
            ->where('is_active', true)
            ->where('position', 'main_slider')
            ->where(fn ($q) => $q->whereNull('starts_at')->orWhere('starts_at', '<=', $now))
            ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>=', $now))
            ->orderBy('sort_order')
            ->get()
            ->map(fn (Banner $b) => [
                'id' => $b->id,
                'title' => $b->title,
                'cta' => 'Shop now',
                'href' => $b->url ?: '/products',
                'image' => $this->imageUrl($b->image_path),
            ])
            ->all();

        // No banners yet: show one built-in welcome slide so the hero is
        // never empty. It carries no image — the carousel renders it as a
        // dark welcome panel. The moment a real main_slider banner is
        // added in the ERP, it takes over automatically.
        if ($slides === []) {
            $slides[] = [
                'id' => 'welcome',
                'title' => 'Welcome to Mobile Bazar',
                'subtitle' => 'New and pre-owned phones, accessories and more — genuine products, honest prices, ready at a store near you.',
                'eyebrow' => 'Mobile Bazar',
                'cta' => 'Shop now',
                'href' => '/products',
                'image' => null,
            ];
        }

        return $slides;
    }

    // ------------------------------------------------------------------
    // Stores
    // ------------------------------------------------------------------

    public function storeCard(Store $store): array
    {
        $address = $store->address;

        return [
            'id' => $store->id,
            'name' => $store->name,
            'address' => trim(implode(', ', array_filter([
                $address?->line1,
                $address?->line2,
                $address?->village_or_area,
            ]))),
            'city' => $address?->city ?? ($store->location ?? ''),
            'pincode' => $address?->postal_code,
            'phone' => $store->phone ?? '',
            'image' => $this->imageUrl($store->image_asset_path),
            'opensAt' => null,
            'closesAt' => null,
            'slug' => $store->code,
            'lat' => $store->lat !== null ? (float) $store->lat : null,
            'lng' => $store->lng !== null ? (float) $store->lng : null,
            'email' => $store->email,
            'whatsapp' => $store->phone ? preg_replace('/\D+/', '', (string) $store->phone) : null,
            'mapsUrl' => ($store->lat !== null && $store->lng !== null)
                ? 'https://www.google.com/maps/search/?api=1&query='.$store->lat.','.$store->lng
                : null,
        ];
    }

    public function publicStores(): Collection
    {
        return Store::query()
            ->where('is_active', true)
            ->where('is_public', true)
            ->with('address')
            ->orderBy('name')
            ->get();
    }

    // ------------------------------------------------------------------
    // Cart / orders / addresses / reviews
    // ------------------------------------------------------------------

    /** @return array{lines: array, count: int, subtotal: float, mrpTotal: float} */
    public function cartData(?Cart $cart): array
    {
        if ($cart === null) {
            return ['lines' => [], 'count' => 0, 'subtotal' => 0.0, 'mrpTotal' => 0.0];
        }

        $cart->loadMissing(['items.productVariant.product.brand', 'items.productVariant.product.category', 'items.productVariant.product.images', 'items.productVariant.attributeValues.attribute', 'items.stockUnit']);

        $variantIds = $cart->items->pluck('product_variant_id')->unique()->all();
        $availability = $this->availabilityByVariant($variantIds);

        $lines = [];
        $subtotal = 0.0;
        $mrpTotal = 0.0;
        foreach ($cart->items as $item) {
            $variant = $item->productVariant;
            $product = $variant?->product;
            if ($variant === null || $product === null) {
                continue;
            }
            $product->setRelation('variants', collect([$variant]));
            $card = $this->productCard($product);
            $price = (float) $item->unit_price;
            $subtotal += $price * $item->quantity;
            $mrpTotal += (float) ($card['mrp'] ?? $price) * $item->quantity;

            $color = null;
            $storage = null;
            foreach ($variant->attributeValues as $value) {
                $name = $value->attribute?->name ?? '';
                if (preg_match('/colou?r/i', $name)) {
                    $color = $value->value;
                }
                if (preg_match('/storage|rom|capacity/i', $name)) {
                    $storage = $value->value;
                }
            }

            $lines[] = [
                'id' => $item->id,
                'product' => $card,
                'quantity' => $item->quantity,
                'maxQuantity' => $product->is_serialized
                    ? 1
                    : max($item->quantity, $availability[$variant->id] ?? 0),
                'color' => $color,
                'storage' => $storage,
                'variantId' => $variant->id,
            ];
        }

        return [
            'lines' => $lines,
            'count' => collect($lines)->sum('quantity'),
            'subtotal' => round($subtotal, 2),
            'mrpTotal' => round($mrpTotal, 2),
        ];
    }

    public function orderData(Order $order): array
    {
        $order->loadMissing(['items', 'store.address', 'address', 'statusLogs']);

        $items = $order->items->map(function ($item) {
            $snapshot = is_array($item->product_snapshot) ? $item->product_snapshot : [];

            return [
                'id' => $item->id,
                'name' => $snapshot['name'] ?? $item->manual_item_name ?? 'Item',
                'href' => isset($snapshot['product_id']) ? '/p/'.$snapshot['product_id'] : '/products',
                'image' => $snapshot['image'] ?? null,
                'brand' => $snapshot['brand'] ?? null,
                'quantity' => $item->quantity,
                'price' => (float) $item->unit_price,
                'condition' => $snapshot['condition'] ?? null,
                'variant' => $snapshot['variant_name'] ?? null,
            ];
        })->all();

        $mrpTotal = $order->items->sum(function ($item) {
            $snapshot = is_array($item->product_snapshot) ? $item->product_snapshot : [];
            $mrp = isset($snapshot['mrp']) ? (float) $snapshot['mrp'] : (float) $item->unit_price;

            return $mrp * $item->quantity;
        });

        $snapshotAddress = is_array($order->address_snapshot) ? $order->address_snapshot : null;

        return [
            'id' => $order->id,
            'number' => $order->order_number,
            'status' => $order->status,
            'placedAt' => $order->placed_at?->toIso8601String() ?? $order->created_at?->toIso8601String(),
            'expectedBy' => in_array($order->status, ['delivered', 'cancelled', 'returned'], true)
                ? null
                : $order->placed_at?->copy()->addDays($order->delivery_method === 'pickup' ? 1 : 3)->toIso8601String(),
            'items' => $items,
            'mrpTotal' => round((float) $mrpTotal, 2),
            'discount' => (float) $order->discount_total,
            'deliveryFee' => (float) $order->shipping_total,
            'total' => (float) $order->grand_total,
            'paymentMethod' => $order->payment_method ?? 'cod',
            'paymentStatus' => $order->payment_status === 'paid' ? 'paid' : ($order->payment_status === 'refunded' ? 'refunded' : 'pending'),
            'deliveryMethod' => $order->delivery_method ?? 'delivery',
            'address' => $snapshotAddress ? [
                'id' => 0,
                'name' => $snapshotAddress['name'] ?? '',
                'phone' => $snapshotAddress['phone'] ?? '',
                'line1' => $snapshotAddress['line1'] ?? '',
                'line2' => $snapshotAddress['line2'] ?? null,
                'landmark' => $snapshotAddress['landmark'] ?? null,
                'city' => $snapshotAddress['city'] ?? '',
                'state' => $snapshotAddress['state'] ?? '',
                'pincode' => $snapshotAddress['pincode'] ?? '',
                'type' => $snapshotAddress['type'] ?? 'home',
                'isDefault' => false,
            ] : null,
            'store' => $order->store ? $this->storeCard($order->store) : null,
            'timeline' => $this->orderTimeline($order),
        ];
    }

    /** @return array<int, array{label: string, description: ?string, at: ?string}> */
    public function orderTimeline(Order $order): array
    {
        $flow = [
            'placed' => 'Order placed',
            'confirmed' => 'Confirmed',
            'packed' => 'Packed',
            'shipped' => 'Shipped',
            'out_for_delivery' => 'Out for delivery',
            'delivered' => 'Delivered',
        ];

        if ($order->status === 'cancelled') {
            return [
                ['label' => 'Order placed', 'description' => null, 'at' => $order->placed_at?->toIso8601String()],
                ['label' => 'Cancelled', 'description' => null, 'at' => $order->statusLogs->where('to_status', 'cancelled')->first()?->created_at?->toIso8601String()],
            ];
        }
        if ($order->status === 'returned') {
            return [
                ['label' => 'Order placed', 'description' => null, 'at' => $order->placed_at?->toIso8601String()],
                ['label' => 'Delivered', 'description' => null, 'at' => $order->statusLogs->where('to_status', 'delivered')->first()?->created_at?->toIso8601String()],
                ['label' => 'Returned', 'description' => null, 'at' => $order->statusLogs->where('to_status', 'returned')->first()?->created_at?->toIso8601String()],
            ];
        }

        // Steps the order has not reached yet have no log row, so their
        // `at` stays null — the design renders the first undated step as
        // "up next".
        $steps = [];
        foreach ($flow as $status => $label) {
            $at = $status === 'placed'
                ? $order->placed_at?->toIso8601String()
                : $order->statusLogs->where('to_status', $status)->first()?->created_at?->toIso8601String();
            $steps[] = ['label' => $label, 'description' => null, 'at' => $at];
        }

        return $steps;
    }

    public function addressData(UserAddress $userAddress): array
    {
        $address = $userAddress->address;

        return [
            'id' => $userAddress->id,
            'name' => $userAddress->recipient_name,
            'phone' => $userAddress->recipient_phone,
            'line1' => $address?->line1 ?? '',
            'line2' => $address?->line2,
            'landmark' => $address?->village_or_area,
            'city' => $address?->city ?? '',
            'state' => $address?->state ?? '',
            'pincode' => $address?->postal_code ?? '',
            'type' => in_array($userAddress->type, ['home', 'work', 'other'], true) ? $userAddress->type : 'home',
            'isDefault' => (bool) $userAddress->is_default,
        ];
    }

    public function reviewData(Review $review): array
    {
        return [
            'id' => $review->id,
            'author' => $review->user?->name ?? $review->customer?->name ?? 'Customer',
            'rating' => (int) $review->rating,
            'title' => $review->title,
            'body' => $review->comment ?? '',
            'at' => $review->created_at?->toIso8601String(),
            'verified' => (bool) $review->is_verified_purchase,
            'variant' => null,
        ];
    }

    /** @return array{average: float, total: int, breakdown: array<int, int>} */
    public function ratingSummary(int $productId): array
    {
        $rows = Review::query()
            ->where('product_id', $productId)
            ->where('status', 'approved')
            ->groupBy('rating')
            ->selectRaw('rating, COUNT(*) as total')
            ->pluck('total', 'rating');

        $breakdown = [1 => 0, 2 => 0, 3 => 0, 4 => 0, 5 => 0];
        $total = 0;
        $sum = 0;
        foreach ($rows as $rating => $count) {
            $breakdown[(int) $rating] = (int) $count;
            $total += (int) $count;
            $sum += (int) $rating * (int) $count;
        }

        return [
            'average' => $total > 0 ? round($sum / $total, 1) : 0.0,
            'total' => $total,
            'breakdown' => $breakdown,
        ];
    }
}
