<?php

declare(strict_types=1);

namespace App\Http\Controllers\Storefront;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Response;

/**
 * Catalog: listing (one query for /products, /search and every filtered
 * view), product detail, reviews, categories, brands, search suggestions.
 *
 * Filtering is fully server-side and driven by the same URL params the
 * design's filter sheet writes: q, category, brands, condition,
 * min_price, max_price, battery_min, deal, sort, page.
 */
class CatalogController extends StorefrontController
{
    public function products(Request $request): Response
    {
        [$title, $paginator] = $this->listing($request);

        return $this->render($request, 'storefront/products', [
            'title' => $title,
            'products' => $paginator,
            'breadcrumbs' => [
                ['label' => 'Home', 'href' => '/'],
                ['label' => $title],
            ],
            'filterBrands' => $this->filterBrands(),
        ]);
    }

    public function search(Request $request): Response
    {
        // The search page is a discovery screen (trending + categories +
        // live suggestions); results themselves live on /products?q=.
        return $this->render($request, 'storefront/search', [
            'trending' => $this->trendingTerms(),
            'categories' => $this->data->categoryCards(),
        ]);
    }

    public function suggest(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));
        if (mb_strlen($q) < 2) {
            return response()->json(['terms' => [], 'products' => []]);
        }

        $products = Product::query()->active()
            ->with(['brand', 'category', 'images', 'variants'])
            ->where(fn (Builder $query) => $query
                ->where('name', 'like', "%{$q}%")
                ->orWhereHas('brand', fn (Builder $b) => $b->where('name', 'like', "%{$q}%"))
                ->orWhereHas('category', fn (Builder $c) => $c->where('name', 'like', "%{$q}%")))
            ->limit(6)
            ->get();

        $terms = collect([$q])
            ->merge($products->pluck('name'))
            ->merge($products->map(fn (Product $p) => $p->brand?->name))
            ->merge($products->map(fn (Product $p) => $p->category?->name))
            ->filter()
            ->unique()
            ->take(6)
            ->values()
            ->all();

        return response()->json([
            'terms' => $terms,
            'products' => $this->data->productCards($products),
        ]);
    }

    public function show(Request $request, int $id): Response
    {
        $product = Product::query()->active()->with(['brand', 'category'])->findOrFail($id);

        $detail = $this->data->productDetail($product);

        $related = Product::query()->active()
            ->with(['brand', 'category', 'images', 'variants'])
            ->where('category_id', $product->category_id)
            ->where('id', '<>', $product->id)
            ->latest('id')
            ->limit(8)
            ->get();

        return $this->render($request, 'storefront/product-detail', [
            'product' => $detail,
            'related' => $this->data->productCards($related),
            'inWishlist' => $this->inWishlist($request, $product->id),
        ]);
    }

    public function reviews(Request $request, int $id): Response
    {
        $product = Product::query()->active()->with(['brand', 'category', 'images', 'variants'])->findOrFail($id);

        $reviews = Review::query()
            ->where('product_id', $product->id)
            ->where('status', 'approved')
            ->with(['user', 'customer'])
            ->when($request->query('rating'), fn (Builder $q, $rating) => $q->where('rating', (int) $rating))
            ->latest('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Review $r) => $this->data->reviewData($r));

        return $this->render($request, 'storefront/reviews', [
            'product' => $this->data->productCards([$product])[0] ?? null,
            'summary' => $this->data->ratingSummary($product->id),
            'reviews' => $reviews,
            'canReview' => $request->user() !== null,
        ]);
    }

    public function categories(Request $request): Response
    {
        $categories = Category::query()->where('is_active', true)
            ->orderBy('sort_order')->orderBy('name')->get();

        return $this->render($request, 'storefront/categories', [
            'categories' => $this->data->categoryCards($categories),
        ]);
    }

    public function brands(Request $request): Response
    {
        $brands = Brand::query()->where('is_active', true)->orderBy('name')->get();

        $counts = DB::table('products')
            ->where('is_active', true)
            ->whereNull('deleted_at')
            ->whereNotNull('brand_id')
            ->groupBy('brand_id')
            ->selectRaw('brand_id, COUNT(*) as total')
            ->pluck('total', 'brand_id');

        return $this->render($request, 'storefront/brands', [
            'brands' => $brands->map(fn (Brand $b) => [
                'name' => $b->name,
                'href' => '/products?brand='.$b->slug,
                'logo' => $this->data->imageUrl($b->logo_path),
                'productCount' => (int) ($counts[$b->id] ?? 0),
            ])->all(),
        ]);
    }

    // ------------------------------------------------------------------

    private function inWishlist(Request $request, int $productId): bool
    {
        $user = $request->user();
        if ($user === null) {
            return false;
        }

        return \App\Models\Wishlist::query()
            ->where('user_id', $user->id)
            ->where('product_id', $productId)
            ->exists();
    }

    /** Brand names that actually have products — the filter sheet's list. */
    private function filterBrands(): array
    {
        return Brand::query()->where('is_active', true)
            ->whereHas('products', fn (Builder $p) => $p->where('is_active', true))
            ->orderBy('name')
            ->pluck('name')
            ->all();
    }

    private function trendingTerms(): array
    {
        return collect()
            ->merge(Category::query()->where('is_active', true)->orderBy('sort_order')->limit(4)->pluck('name'))
            ->merge(Brand::query()->where('is_active', true)->orderBy('name')->limit(4)->pluck('name'))
            ->unique()
            ->values()
            ->all();
    }

    /**
     * The shared listing query.
     *
     * @return array{0: string, 1: mixed} [title, paginator of Product cards]
     */
    private function listing(Request $request): array
    {
        $q = trim((string) $request->query('q', ''));
        $categorySlug = (string) $request->query('category', '');
        $brandSlug = (string) $request->query('brand', '');
        $brands = array_filter(array_map('trim', explode(',', (string) $request->query('brands', ''))));
        $condition = (string) $request->query('condition', '');
        $deal = $request->query('deal') === '1';
        $minPrice = $request->query('min_price') !== null ? (float) $request->query('min_price') : null;
        $maxPrice = $request->query('max_price') !== null ? (float) $request->query('max_price') : null;
        $batteryMin = $request->query('battery_min') !== null ? (int) $request->query('battery_min') : null;
        $sort = (string) $request->query('sort', 'relevance');

        $query = Product::query()->active()
            ->with(['brand', 'category', 'images', 'variants'])
            // In stock somewhere in the chain (snapshot-based; the card
            // payload nets out live reservations per variant).
            ->whereHas('variants', fn (Builder $v) => $v
                ->where('is_active', true)
                ->whereExists(fn ($sub) => $sub
                    ->select(DB::raw(1))
                    ->from('stock_snapshots')
                    ->whereColumn('stock_snapshots.product_variant_id', 'product_variants.id')
                    ->whereRaw('stock_snapshots.quantity_on_hand - stock_snapshots.quantity_reserved > 0')));

        if ($q !== '') {
            $query->where(fn (Builder $w) => $w
                ->where('name', 'like', "%{$q}%")
                ->orWhereHas('brand', fn (Builder $b) => $b->where('name', 'like', "%{$q}%"))
                ->orWhereHas('category', fn (Builder $c) => $c->where('name', 'like', "%{$q}%")));
        }

        $category = null;
        if ($categorySlug !== '') {
            $category = Category::query()->where('slug', $categorySlug)->first();
            if ($categorySlug === 'accessories' && $category === null) {
                // The design's "Accessories" bucket = everything that is not a phone.
                $query->whereHas('category', fn (Builder $c) => $c->where('slug', '<>', 'mobiles'));
            } elseif ($category !== null) {
                $query->where('category_id', $category->id);
            } else {
                $query->whereRaw('1 = 0');
            }
        }

        if ($brandSlug !== '') {
            $query->whereHas('brand', fn (Builder $b) => $b->where('slug', $brandSlug));
        }
        if ($brands !== []) {
            $query->whereHas('brand', fn (Builder $b) => $b
                ->whereIn('name', $brands)
                ->orWhereIn('slug', $brands));
        }

        if ($condition === 'used') {
            $query->where(fn (Builder $w) => $w
                ->whereHas('variants.stockUnits', fn (Builder $u) => $u
                    ->where('status', 'available')->where('is_saleable', true)
                    ->whereRaw("UPPER(COALESCE(device_condition, '')) <> 'NEW'"))
                ->orWhereHas('variants.stockBatches', fn (Builder $b) => $b
                    ->where('is_saleable', true)->where('remaining_qty', '>', 0)
                    ->whereRaw("LOWER(COALESCE(product_condition, 'new')) <> 'new'")));
        } elseif ($condition === 'new') {
            $query->where(fn (Builder $w) => $w
                ->whereHas('variants.stockUnits', fn (Builder $u) => $u
                    ->where('status', 'available')->where('is_saleable', true)
                    ->whereRaw("UPPER(COALESCE(device_condition, 'NEW')) = 'NEW'"))
                ->orWhereHas('variants.stockBatches', fn (Builder $b) => $b
                    ->where('is_saleable', true)->where('remaining_qty', '>', 0)
                    ->whereRaw("LOWER(COALESCE(product_condition, 'new')) = 'new'")));
        }

        if ($deal) {
            $query->whereHas('variants', fn (Builder $v) => $v
                ->where('is_active', true)
                ->where(fn (Builder $d) => $d
                    ->whereColumn('mrp', '>', 'selling_price')
                    ->orWhereColumn('compare_price', '>', 'selling_price')));
        }

        if ($minPrice !== null || $maxPrice !== null) {
            $query->whereHas('variants', function (Builder $v) use ($minPrice, $maxPrice) {
                $v->where('is_active', true);
                if ($minPrice !== null) {
                    $v->where('selling_price', '>=', $minPrice);
                }
                if ($maxPrice !== null) {
                    $v->where('selling_price', '<=', $maxPrice);
                }
            });
        }

        if ($batteryMin !== null) {
            $query->whereHas('variants.stockUnits', fn (Builder $u) => $u
                ->where('status', 'available')->where('is_saleable', true)
                ->where('overall_health', '>=', $batteryMin));
        }

        switch ($sort) {
            case 'newest':
                $query->latest('id');
                break;
            case 'price_asc':
                $query->orderBy(DB::raw('(SELECT MIN(selling_price) FROM product_variants WHERE product_variants.product_id = products.id AND is_active = 1)'));
                break;
            case 'price_desc':
                $query->orderByDesc(DB::raw('(SELECT MIN(selling_price) FROM product_variants WHERE product_variants.product_id = products.id AND is_active = 1)'));
                break;
            case 'rating':
            case 'best':
                $query->orderByDesc(DB::raw('(SELECT AVG(rating) FROM reviews WHERE reviews.product_id = products.id AND reviews.status = \'approved\')'));
                break;
            default: // relevance
                $query->orderByDesc('is_featured')->orderByDesc('is_best_seller')->latest('id');
                break;
        }

        $paginator = $query->paginate(24)->withQueryString();
        $cards = $this->data->productCards($paginator->getCollection());
        $paginator->setCollection(collect($cards));

        $title = $this->listingTitle($q, $deal, $brands, $brandSlug, $category, $condition);

        return [$title, $paginator];
    }

    private function listingTitle(string $q, bool $deal, array $brands, string $brandSlug, ?Category $category, string $condition): string
    {
        if ($q !== '') {
            return 'Results for "'.$q.'"';
        }
        if ($deal) {
            return 'Deals';
        }
        if (count($brands) === 1) {
            return (string) $brands[0];
        }
        if ($brandSlug !== '') {
            return Brand::query()->where('slug', $brandSlug)->value('name') ?? 'All products';
        }
        if ($category !== null) {
            return $condition === 'used' && $category->slug === 'mobiles' ? 'Used phones' : $category->name;
        }
        if ($condition === 'used') {
            return 'Used phones';
        }

        return 'All products';
    }
}
