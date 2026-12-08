<?php

declare(strict_types=1);

namespace App\Http\Controllers\Storefront;

use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/**
 * Shopper product reviews. Reviews are moderated: a submission lands as
 * 'pending' and only appears on the site once the team approves it.
 */
class ReviewController extends StorefrontController
{
    public function store(Request $request, int $id): RedirectResponse
    {
        $product = Product::query()->active()->findOrFail($id);
        $user = $request->user();
        $customer = $this->context->customerFor($user);

        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'title' => ['nullable', 'string', 'max:80'],
            'body' => ['required', 'string', 'min:10', 'max:1000'],
        ]);

        $already = Review::query()
            ->where('product_id', $product->id)
            ->where('user_id', $user->id)
            ->whereIn('status', ['pending', 'approved'])
            ->exists();
        if ($already) {
            return back()->with('error', 'You have already reviewed this product.');
        }

        $verified = $customer !== null && Order::query()
            ->where('customer_id', $customer->id)
            ->where('status', 'delivered')
            ->whereHas('items.productVariant', fn ($q) => $q->where('product_id', $product->id))
            ->exists();

        Review::create([
            'product_id' => $product->id,
            'customer_id' => $customer?->id,
            'user_id' => $user->id,
            'rating' => $validated['rating'],
            'title' => $validated['title'] ?? null,
            'comment' => $validated['body'],
            'is_verified_purchase' => $verified,
            'status' => 'pending',
        ]);

        return back()->with('success', 'Thanks! Your review was submitted and will appear after a quick check.');
    }
}
