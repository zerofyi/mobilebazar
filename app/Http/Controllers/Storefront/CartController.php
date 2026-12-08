<?php

declare(strict_types=1);

namespace App\Http\Controllers\Storefront;

use App\Models\CartItem;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StockReservation;
use App\Models\StockUnit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Response;

class CartController extends StorefrontController
{
    public function show(Request $request): Response
    {
        $cart = $this->context->currentCart($request);
        $payload = $this->data->cartData($cart);

        return $this->render($request, 'storefront/cart', [
            'items' => $payload['lines'],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer'],
            'variant_id' => ['nullable', 'integer'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:99'],
            'color' => ['nullable', 'string', 'max:100'],
            'storage' => ['nullable', 'string', 'max:100'],
        ]);

        $product = Product::query()->active()
            ->with(['variants.attributeValues.attribute'])
            ->find($validated['product_id']);

        if ($product === null) {
            return back()->with('error', 'This product is no longer available.');
        }

        $variant = $this->resolveVariant(
            $product,
            $validated['variant_id'] ?? null,
            $validated['color'] ?? null,
            $validated['storage'] ?? null,
        );

        if ($variant === null) {
            return back()->with('error', 'This variant is no longer available.');
        }

        $cart = $this->context->currentCart($request, create: true);
        $quantity = (int) ($validated['quantity'] ?? 1);

        DB::transaction(function () use ($cart, $product, $variant, $quantity) {
            if ($product->is_serialized) {
                $this->addSerializedUnit($cart, $variant);
            } else {
                $this->addBulkQuantity($cart, $variant, $quantity);
            }
        });

        if (session()->has('storefront_error')) {
            return back()->with('error', session()->pull('storefront_error'));
        }

        return back()->with('success', 'Added to cart.');
    }

    public function update(Request $request, int $item): RedirectResponse
    {
        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:0', 'max:99'],
        ]);

        $cart = $this->context->currentCart($request);
        $line = $cart?->items()->where('id', $item)->first();
        if ($line === null) {
            return back()->with('error', 'That item is no longer in your cart.');
        }

        $quantity = (int) $validated['quantity'];
        if ($quantity === 0 || $line->stock_unit_id !== null) {
            // Serialized lines are single units: any change removes them
            // only via the remove action; quantity edits keep them at 1.
            if ($quantity === 0) {
                $line->delete();
            }

            return back();
        }

        $availability = $this->data->availabilityByVariant([$line->product_variant_id])[$line->product_variant_id] ?? 0;
        $line->forceFill(['quantity' => max(1, min($quantity, max(1, $availability)))])->save();

        return back();
    }

    public function destroy(Request $request, int $item): RedirectResponse
    {
        $cart = $this->context->currentCart($request);
        $cart?->items()->where('id', $item)->delete();

        return back();
    }

    // ------------------------------------------------------------------

    private function addSerializedUnit($cart, ProductVariant $variant): void
    {
        $pinnedIds = $cart->items()->whereNotNull('stock_unit_id')->pluck('stock_unit_id')->all();
        $reservedUnitIds = StockReservation::query()
            ->where('status', 'active')
            ->where('expires_at', '>', now())
            ->whereNotNull('stock_unit_id')
            ->pluck('stock_unit_id')
            ->all();

        $unit = StockUnit::query()
            ->where('product_variant_id', $variant->id)
            ->where('status', 'available')
            ->where('is_saleable', true)
            ->whereNotIn('id', array_merge($pinnedIds, $reservedUnitIds))
            ->orderBy('id')
            ->first();

        if ($unit === null) {
            session()->flash('storefront_error', 'This item just went out of stock.');

            return;
        }

        CartItem::create([
            'cart_id' => $cart->id,
            'product_variant_id' => $variant->id,
            'quantity' => 1,
            'unit_price' => (float) $unit->selling_price > 0 ? (float) $unit->selling_price : (float) $variant->selling_price,
            'stock_unit_id' => $unit->id,
        ]);
    }

    private function addBulkQuantity($cart, ProductVariant $variant, int $quantity): void
    {
        $availability = $this->data->availabilityByVariant([$variant->id])[$variant->id] ?? 0;
        if ($availability <= 0) {
            session()->flash('storefront_error', 'This item is out of stock.');

            return;
        }

        $line = $cart->items()
            ->where('product_variant_id', $variant->id)
            ->whereNull('stock_unit_id')
            ->first();

        if ($line !== null) {
            $line->forceFill(['quantity' => min($availability, $line->quantity + $quantity)])->save();
        } else {
            CartItem::create([
                'cart_id' => $cart->id,
                'product_variant_id' => $variant->id,
                'quantity' => min($availability, $quantity),
                'unit_price' => (float) $variant->selling_price,
                'stock_unit_id' => null,
            ]);
        }
    }

    private function resolveVariant(Product $product, ?int $variantId, ?string $color, ?string $storage): ?ProductVariant
    {
        $variants = $product->variants->where('is_active', true)->values();
        if ($variants->isEmpty()) {
            return null;
        }

        if ($variantId !== null) {
            return $variants->firstWhere('id', $variantId);
        }

        if ($color !== null || $storage !== null) {
            $matches = $variants->filter(function (ProductVariant $variant) use ($color, $storage) {
                $ok = true;
                foreach ($variant->attributeValues as $value) {
                    $name = $value->attribute?->name ?? '';
                    if ($color !== null && preg_match('/colou?r/i', $name)) {
                        $ok = $ok && strcasecmp($value->value, $color) === 0;
                    }
                    if ($storage !== null && preg_match('/storage|rom|capacity/i', $name)) {
                        $ok = $ok && strcasecmp($value->value, $storage) === 0;
                    }
                }

                return $ok;
            });
            if ($matches->count() === 1) {
                return $matches->first();
            }
            if ($matches->count() > 1) {
                $variants = $matches;
            }
        }

        // Representative: cheapest in-stock, else cheapest overall.
        $availability = $this->data->availabilityByVariant($variants->pluck('id')->all());

        return $variants
            ->sortBy(fn (ProductVariant $v) => [($availability[$v->id] ?? 0) > 0 ? 0 : 1, (float) $v->selling_price])
            ->first();
    }
}
