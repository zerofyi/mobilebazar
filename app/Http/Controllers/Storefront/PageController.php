<?php

declare(strict_types=1);

namespace App\Http\Controllers\Storefront;

use Illuminate\Http\Request;
use Inertia\Response;

/**
 * Static storefront pages. Policy text lives in the frontend config
 * (resources/js/config/policies.ts) — the same content the design
 * shipped; the controller only validates the slug and passes it on.
 */
class PageController extends StorefrontController
{
    /** Slugs that exist in resources/js/config/policies.ts. */
    private const POLICY_SLUGS = [
        'terms',
        'privacy',
        'returns',
        'warranty',
        'shipping',
    ];

    public function about(Request $request): Response
    {
        return $this->render($request, 'storefront/about', [
            'stores' => $this->data->publicStores()
                ->map(fn ($s) => $this->data->storeCard($s))
                ->all(),
            'reviewStats' => $this->reviewStats(),
        ]);
    }

    public function support(Request $request): Response
    {
        return $this->render($request, 'storefront/support', [
            'stores' => $this->data->publicStores()
                ->map(fn ($s) => $this->data->storeCard($s))
                ->all(),
        ]);
    }

    public function policies(Request $request): Response
    {
        return $this->render($request, 'storefront/policies', []);
    }

    public function policy(Request $request, string $slug): Response
    {
        abort_unless(in_array($slug, self::POLICY_SLUGS, true), 404);

        return $this->render($request, 'storefront/policy-detail', [
            'slug' => $slug,
        ]);
    }

    public function welcome(Request $request): Response
    {
        $cards = StorefrontData::productCards(
            Product::query()->where('is_active', true)->latest('id')->limit(30)->get()
        )->take(2)->values();

        return $this->render($request, 'storefront/welcome', [
            'products' => $cards,
        ]);
    }

    public function paymentFailed(Request $request): Response
    {
        return $this->render($request, 'storefront/payment-failed', []);
    }

    private function reviewStats(): array
    {
        $agg = \App\Models\Review::query()->where('status', 'approved')
            ->selectRaw('AVG(rating) as avg_rating, COUNT(*) as total')
            ->first();

        return [
            'average' => $agg && $agg->avg_rating !== null ? round((float) $agg->avg_rating, 1) : 0.0,
            'total' => (int) ($agg->total ?? 0),
        ];
    }
}
