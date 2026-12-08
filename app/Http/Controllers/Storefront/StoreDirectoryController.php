<?php

declare(strict_types=1);

namespace App\Http\Controllers\Storefront;

use App\Models\Store;
use Illuminate\Http\Request;
use Inertia\Response;

class StoreDirectoryController extends StorefrontController
{
    public function index(Request $request): Response
    {
        $stores = $this->data->publicStores()
            ->map(fn (Store $s) => $this->data->storeCard($s))
            ->all();

        return $this->render($request, 'storefront/stores', [
            'stores' => $stores,
        ]);
    }

    public function show(Request $request, string $slug): Response
    {
        $store = Store::query()
            ->where('is_active', true)
            ->where('is_public', true)
            ->with('address')
            ->where(fn ($q) => $q->where('code', $slug)->orWhere('id', (int) $slug))
            ->firstOrFail();

        // A few in-stock products from this store for the store page rail.
        $variantIds = \App\Models\StockSnapshot::query()
            ->where('store_id', $store->id)
            ->whereRaw('quantity_on_hand - quantity_reserved > 0')
            ->pluck('product_variant_id');

        $products = \App\Models\Product::query()->active()
            ->with(['brand', 'category', 'images', 'variants'])
            ->whereHas('variants', fn ($v) => $v->whereIn('id', $variantIds))
            ->latest('id')
            ->limit(8)
            ->get();

        return $this->render($request, 'storefront/store-detail', [
            'store' => $this->data->storeCard($store),
            'products' => $this->data->productCards($products),
            'stores' => $this->data->publicStores()
                ->reject(fn (Store $s) => $s->id === $store->id)
                ->map(fn (Store $s) => $this->data->storeCard($s))
                ->values()
                ->all(),
        ]);
    }
}
