<?php

declare(strict_types=1);

namespace App\Services\Storefront;

use App\Models\Cart;
use App\Models\Customer;
use App\Models\Store;
use App\Models\User;
use Illuminate\Http\Request;

/**
 * Who is shopping, and which cart is theirs.
 *
 * Identity model (the main app's, unchanged): shoppers authenticate as
 * users (Fortify). A user maps to at most one customers row — carts and
 * orders hang off customers, wishlists/reviews/addresses can also key
 * off the user directly. Guests shop with a session cart and only get a
 * customer row at checkout (matched/created by mobile number).
 */
class ShopperContext
{
    public function __construct(private readonly StorefrontData $data) {}

    /** The customer profile linked to this user, if one exists yet. */
    public function customerFor(?User $user): ?Customer
    {
        if ($user === null) {
            return null;
        }

        $customer = Customer::query()->where('user_id', $user->id)->first();
        if ($customer !== null) {
            return $customer;
        }

        // Fall back to the mobile number: POS-created customers predate
        // the account. Link them on first sight (checkout confirms it).
        if (! empty($user->mobile)) {
            return Customer::query()->where('phone_primary', $user->mobile)->first();
        }

        return null;
    }

    /**
     * Find-or-create the customer for checkout and link the account.
     * Customers are keyed by mobile number across the whole business.
     */
    public function ensureCustomer(?User $user, string $name, string $phone): Customer
    {
        $customer = Customer::query()->where('phone_primary', $phone)->first();

        if ($customer === null) {
            $customer = Customer::create([
                'name' => $name,
                'phone_primary' => $phone,
                'user_id' => $user?->id,
                'status' => 'active',
            ]);
        } elseif ($user !== null && $customer->user_id === null) {
            $customer->forceFill(['user_id' => $user->id])->save();
        }

        return $customer;
    }

    /**
     * The active cart for this request. Guests: by session id. Signed-in
     * shoppers: by customer when one is linked; a guest cart built before
     * login is merged into the customer cart on first sight.
     *
     * With $create = false nothing is persisted (page reads).
     */
    public function currentCart(Request $request, bool $create = false): ?Cart
    {
        $user = $request->user();
        $customer = $this->customerFor($user);
        $sessionId = $request->session()->getId();

        $sessionCart = Cart::query()
            ->where('session_id', $sessionId)
            ->where('status', 'active')
            ->latest('id')
            ->first();

        if ($customer !== null) {
            $cart = Cart::query()
                ->where('customer_id', $customer->id)
                ->where('status', 'active')
                ->latest('id')
                ->first();

            if ($cart === null && $sessionCart !== null) {
                // Claim the guest cart for the now-known customer.
                $sessionCart->forceFill(['customer_id' => $customer->id])->save();

                return $sessionCart;
            }

            if ($cart !== null && $sessionCart !== null && $sessionCart->id !== $cart->id) {
                $this->mergeCarts($sessionCart, $cart);
            }

            if ($cart === null && $create) {
                $cart = Cart::create([
                    'customer_id' => $customer->id,
                    'session_id' => $sessionId,
                    'status' => 'active',
                ]);
            }

            return $cart;
        }

        if ($sessionCart === null && $create) {
            $sessionCart = Cart::create([
                'session_id' => $sessionId,
                'status' => 'active',
            ]);
        }

        return $sessionCart;
    }

    private function mergeCarts(Cart $from, Cart $into): void
    {
        $from->loadMissing('items');
        $into->loadMissing('items');

        foreach ($from->items as $item) {
            $existing = $into->items->first(fn ($i) => $i->product_variant_id === $item->product_variant_id
                && $i->stock_unit_id === $item->stock_unit_id);
            if ($existing !== null) {
                $existing->forceFill(['quantity' => $existing->quantity + $item->quantity])->save();
                $item->delete();
            } else {
                $item->forceFill(['cart_id' => $into->id])->save();
            }
        }

        $from->forceFill(['status' => 'merged'])->save();
    }

    public function cartCount(Request $request): int
    {
        $cart = $this->currentCart($request);

        return $cart === null ? 0 : (int) $cart->items()->sum('quantity');
    }

    /** @return array{name: string, email: ?string, phone: ?string, avatar: ?string}|null */
    public function shopper(?User $user): ?array
    {
        if ($user === null) {
            return null;
        }

        return [
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->mobile,
            'avatar' => $this->data->imageUrl($user->avatar),
        ];
    }

    /**
     * Public contact for the support page / footer: the first public
     * store's real phone and email. Nulls when no store publishes them —
     * the UI hides what is missing instead of showing placeholders.
     *
     * @return array{phone: ?string, phoneDisplay: ?string, whatsapp: ?string, email: ?string}
     */
    public function supportContact(): array
    {
        $store = Store::query()
            ->where('is_active', true)
            ->where('is_public', true)
            ->whereNotNull('phone')
            ->orderBy('id')
            ->first();

        $phone = $store?->phone;

        return [
            'phone' => $phone,
            'phoneDisplay' => $phone,
            'whatsapp' => $phone ? preg_replace('/\D+/', '', $phone) : null,
            'email' => $store?->email,
        ];
    }

    /**
     * Props every storefront page receives (the layout shows the cart
     * badge, the account menu and the support contacts).
     */
    public function commonProps(Request $request): array
    {
        return [
            'cartCount' => $this->cartCount($request),
            'shopper' => $this->shopper($request->user()),
            'support' => $this->supportContact(),
        ];
    }
}
