<?php

declare(strict_types=1);

namespace App\Http\Controllers\Storefront;

use App\Models\Product;
use App\Models\Review;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Response;

class HomeController extends StorefrontController
{
    public function index(Request $request): Response
    {
        $withRelations = ['brand', 'category', 'images', 'variants'];

        $base = fn () => Product::query()->active()
            ->with($withRelations)
            ->whereHas('variants', fn (Builder $v) => $v->where('is_active', true));

        $justForYou = $base()
            ->orderByDesc('is_featured')
            ->latest('id')
            ->limit(12)
            ->get();
        $justForYou = $this->onlyAvailable($justForYou);

        $usedPhones = $base()
            ->whereHas('variants.stockUnits', fn (Builder $u) => $u
                ->where('status', 'available')
                ->where('is_saleable', true)
                ->whereRaw("UPPER(COALESCE(device_condition, '')) <> 'NEW'"))
            ->latest('id')
            ->limit(12)
            ->get();

        $bestSellers = $base()
            ->where('is_best_seller', true)
            ->latest('id')
            ->limit(8)
            ->get();
        if ($bestSellers->count() < 4) {
            $bestSellers = $this->onlyAvailable($base()->latest('id')->limit(8)->get());
        }

        $testimonials = Review::query()
            ->where('status', 'approved')
            ->where('rating', '>=', 4)
            ->with(['product.images', 'user', 'customer'])
            ->latest('id')
            ->limit(10)
            ->get()
            ->map(function (Review $review) {
                $row = $this->data->reviewData($review);
                $row['product'] = $review->product ? [
                    'name' => $review->product->name,
                    'href' => '/p/'.$review->product->id,
                    'image' => $this->data->productImageUrl(
                        $review->product->images->sortBy([['is_primary', 'desc'], ['sort_order', 'asc']])->first()
                    ),
                ] : null;

                return $row;
            })
            ->all();

        $reviewAgg = Review::query()->where('status', 'approved')
            ->selectRaw('AVG(rating) as avg_rating, COUNT(*) as total')
            ->first();

        $stores = $this->data->publicStores()->take(8)
            ->map(fn ($s) => $this->data->storeCard($s))
            ->all();

        return $this->render($request, 'storefront/homepage', [
            'slides' => $this->data->heroSlides(),
            'categories' => $this->data->categoryCards(),
            'justForYou' => $this->data->productCards($justForYou),
            'usedPhones' => $this->data->productCards($usedPhones),
            'stores' => $stores,
            'bestSellers' => $this->data->productCards($bestSellers),
            'brands' => $this->data->brandCards(),
            'testimonials' => $testimonials,
            'reviewStats' => [
                'average' => $reviewAgg && $reviewAgg->avg_rating !== null ? round((float) $reviewAgg->avg_rating, 1) : 0.0,
                'total' => (int) ($reviewAgg->total ?? 0),
            ],
        ]);
    }

    /** Keep only products with at least one claimable unit chain-wide. */
    private function onlyAvailable($products)
    {
        $variantIds = $products->flatMap(fn (Product $p) => $p->variants->pluck('id'))->all();
        $availability = $this->data->availabilityByVariant($variantIds);

        return $products->filter(function (Product $p) use ($availability) {
            foreach ($p->variants as $variant) {
                if (($availability[$variant->id] ?? 0) > 0) {
                    return true;
                }
            }

            return false;
        })->values();
    }
}
