<?php

declare(strict_types=1);

namespace App\Http\Controllers\Storefront;

use App\Models\Product;
use App\Models\Wishlist;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;

class WishlistController extends StorefrontController
{
    public function show(Request $request): Response
    {
        $customer = $this->context->customerFor($request->user());

        $rows = Wishlist::query()
            ->where(fn ($q) => $q
                ->where('user_id', $request->user()->id)
                ->when($customer, fn ($q2) => $q2->orWhere('customer_id', $customer->id)))
            ->with(['product.brand', 'product.category', 'product.images', 'product.variants'])
            ->latest('id')
            ->get();

        $products = $rows->map(fn (Wishlist $w) => $w->product)->filter();

        return $this->render($request, 'storefront/wishlist', [
            'products' => $this->data->productCards($products),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer'],
            'variant_id' => ['nullable', 'integer'],
        ]);

        $product = Product::query()->active()->find($validated['product_id']);
        if ($product === null) {
            return back()->with('error', 'This product is no longer available.');
        }

        $customer = $this->context->customerFor($request->user());

        Wishlist::firstOrCreate([
            'user_id' => $request->user()->id,
            'product_id' => $product->id,
            'product_variant_id' => $validated['variant_id'] ?? null,
        ], [
            'customer_id' => $customer?->id,
        ]);

        return back();
    }

    public function destroy(Request $request, int $product): RedirectResponse
    {
        $customer = $this->context->customerFor($request->user());

        Wishlist::query()
            ->where('product_id', $product)
            ->where(fn ($q) => $q
                ->where('user_id', $request->user()->id)
                ->when($customer, fn ($q2) => $q2->orWhere('customer_id', $customer->id)))
            ->delete();

        return back();
    }
}
