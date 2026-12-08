<?php

declare(strict_types=1);

namespace App\Http\Controllers\Storefront;

use App\Http\Requests\Storefront\AddressRequest;
use App\Models\Address;
use App\Models\Order;
use App\Models\UserAddress;
use App\Models\UserPreference;
use App\Models\Wishlist;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Response;

/**
 * The signed-in shopper's account: hub, profile, addresses, settings
 * (notification preferences) and notifications.
 */
class AccountController extends StorefrontController
{
    public function hub(Request $request): Response
    {
        $user = $request->user();
        $customer = $this->context->customerFor($user);

        $activeOrders = $customer === null ? 0 : Order::query()
            ->where('customer_id', $customer->id)
            ->whereIn('status', ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery'])
            ->count();

        return $this->render($request, 'storefront/account', [
            'activeOrders' => $activeOrders,
            'wishlistCount' => Wishlist::query()->where('user_id', $user->id)->count(),
            'unreadNotifications' => $user->unreadNotifications()->count(),
        ]);
    }

    public function profile(Request $request): Response
    {
        return $this->render($request, 'storefront/profile', []);
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'regex:/^[0-9]{10}$/', Rule::unique('users', 'mobile')->ignore($user->id)],
        ]);

        DB::transaction(function () use ($user, $validated) {
            $changes = [
                'name' => $validated['name'],
                'email' => $validated['email'],
            ];
            if (! empty($validated['phone'])) {
                $changes['mobile'] = $validated['phone'];
            }
            if ($changes['email'] !== $user->email) {
                // A changed email must be re-verified (Fortify flow).
                $changes['email_verified_at'] = null;
            }
            $user->forceFill($changes)->save();

            // Keep the linked customer record in step.
            $customer = $this->context->customerFor($user);
            if ($customer !== null) {
                $customerChanges = ['name' => $validated['name']];
                if (! empty($validated['phone'])
                    && ! \App\Models\Customer::query()->where('phone_primary', $validated['phone'])->where('id', '<>', $customer->id)->exists()) {
                    $customerChanges['phone_primary'] = $validated['phone'];
                }
                $customer->forceFill($customerChanges)->save();
            }
        });

        if ($user->email_verified_at === null && $user->wasChanged('email')) {
            $user->sendEmailVerificationNotification();
        }

        return back()->with('success', 'Profile updated.');
    }

    // ------------------------------------------------------------------
    // Addresses
    // ------------------------------------------------------------------

    public function addresses(Request $request): Response
    {
        return $this->render($request, 'storefront/addresses', [
            'addresses' => $this->addressList($request),
        ]);
    }

    public function storeAddress(AddressRequest $request): RedirectResponse
    {
        $this->saveAddress($request, null);

        // The redirect re-renders the page with the fresh address list;
        // the form sheet closes on success.
        return back()->with('success', 'Address saved.');
    }

    public function updateAddress(AddressRequest $request, int $id): RedirectResponse
    {
        $userAddress = $this->ownAddress($request, $id);
        $this->saveAddress($request, $userAddress);

        return back()->with('success', 'Address updated.');
    }

    public function destroyAddress(Request $request, int $id): RedirectResponse
    {
        $userAddress = $this->ownAddress($request, $id);
        DB::transaction(function () use ($userAddress) {
            $address = $userAddress->address;
            $userAddress->delete();
            $address?->delete();
        });

        return back()->with('success', 'Address removed.');
    }

    public function defaultAddress(Request $request, int $id): RedirectResponse
    {
        $userAddress = $this->ownAddress($request, $id);
        DB::transaction(function () use ($request, $userAddress) {
            UserAddress::query()->where('user_id', $request->user()->id)
                ->update(['is_default' => false]);
            $userAddress->forceFill(['is_default' => true])->save();
        });

        return back();
    }

    private function addressList(Request $request): array
    {
        return UserAddress::query()
            ->where('user_id', $request->user()->id)
            ->with('address')
            ->orderByDesc('is_default')
            ->orderBy('id')
            ->get()
            ->map(fn (UserAddress $ua) => $this->data->addressData($ua))
            ->all();
    }

    private function ownAddress(Request $request, int $id): UserAddress
    {
        return UserAddress::query()
            ->where('user_id', $request->user()->id)
            ->where('id', $id)
            ->with('address')
            ->firstOrFail();
    }

    private function saveAddress(AddressRequest $request, ?UserAddress $existing): UserAddress
    {
        $user = $request->user();
        $v = $request->validated();

        return DB::transaction(function () use ($user, $v, $existing) {
            $isDefault = (bool) ($v['is_default'] ?? false)
                || UserAddress::query()->where('user_id', $user->id)->count() === 0;

            if ($isDefault) {
                UserAddress::query()->where('user_id', $user->id)->update(['is_default' => false]);
            }

            $address = $existing?->address ?? new Address;
            $address->forceFill([
                'addressable_type' => $address->addressable_type ?? $user->getMorphClass(),
                'addressable_id' => $address->addressable_id ?? $user->id,
                'type' => 'shipping',
                'line1' => $v['line1'],
                'line2' => $v['line2'] ?? null,
                'village_or_area' => $v['landmark'] ?? null,
                'city' => $v['city'],
                'state' => $v['state'],
                'postal_code' => $v['pincode'],
                'country' => 'India',
                'is_default' => $isDefault,
            ])->save();

            $userAddress = $existing ?? new UserAddress;
            $userAddress->forceFill([
                'user_id' => $user->id,
                'customer_id' => $this->context->customerFor($user)?->id,
                'address_id' => $address->id,
                'type' => $v['type'] ?? 'home',
                'recipient_name' => $v['name'],
                'recipient_phone' => $v['phone'],
                'is_default' => $isDefault,
            ])->save();

            return $userAddress->load('address');
        });
    }

    // ------------------------------------------------------------------
    // Settings + notifications
    // ------------------------------------------------------------------

    public function settings(Request $request): Response
    {
        $prefs = UserPreference::query()->firstOrNew(['user_id' => $request->user()->id]);

        return $this->render($request, 'storefront/settings', [
            'preferences' => [
                'orderUpdates' => $prefs->order_updates ?? true,
                'offers' => $prefs->offers ?? true,
                'priceDrops' => $prefs->price_drops ?? false,
            ],
        ]);
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'order_updates' => ['sometimes', 'boolean'],
            'offers' => ['sometimes', 'boolean'],
            'price_drops' => ['sometimes', 'boolean'],
        ]);

        UserPreference::query()->updateOrCreate(
            ['user_id' => $request->user()->id],
            $validated,
        );

        return back();
    }

    public function notifications(Request $request): Response
    {
        $user = $request->user();

        $notifications = $user->notifications()
            ->paginate(20)
            ->withQueryString()
            ->through(fn ($n) => [
                'id' => $n->id,
                'type' => in_array($n->data['type'] ?? null, ['order', 'offer', 'system'], true) ? $n->data['type'] : 'system',
                'title' => $n->data['title'] ?? 'Notification',
                'body' => $n->data['body'] ?? ($n->data['message'] ?? ''),
                'at' => $n->created_at?->toIso8601String(),
                'read' => $n->read_at !== null,
                'href' => $n->data['href'] ?? ($n->data['url'] ?? null),
            ]);

        return $this->render($request, 'storefront/notifications', [
            'notifications' => $notifications,
            'unreadCount' => $user->unreadNotifications()->count(),
        ]);
    }

    public function readNotification(Request $request, string $id): RedirectResponse
    {
        $request->user()->notifications()->where('id', $id)->first()?->markAsRead();

        return back();
    }

    public function readAllNotifications(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications->markAsRead();

        return back();
    }
}
