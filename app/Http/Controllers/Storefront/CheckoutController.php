<?php

declare(strict_types=1);

namespace App\Http\Controllers\Storefront;

use App\Http\Requests\Storefront\CheckoutRequest;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\StockReservation;
use App\Models\Store;
use App\Models\UserAddress;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Response;

/**
 * Checkout. Money never moves here (no gateway): every payment method
 * settles offline, so orders are created with payment_status 'pending'
 * and the store collects on delivery / pickup.
 *
 * Placing an order does NOT touch ERP stock or journals. It reserves the
 * stock for 48 hours (stock_reservations); the store fulfils from its
 * own sale flow, which is where the invoice and stock-out happen.
 */
class CheckoutController extends StorefrontController
{
    /** Mirrors CART_RULES in resources/js/config/storefront.ts. */
    private const FREE_DELIVERY_ABOVE = 499.0;

    private const DELIVERY_FEE = 49.0;

    private const RESERVATION_HOURS = 48;

    public function show(Request $request): Response|RedirectResponse
    {
        $cart = $this->context->currentCart($request);
        $payload = $this->data->cartData($cart);

        if ($payload['lines'] === []) {
            return redirect('/cart')->with('error', 'Your cart is empty.');
        }

        $addresses = UserAddress::query()
            ->where('user_id', $request->user()->id)
            ->with('address')
            ->orderByDesc('is_default')
            ->orderBy('id')
            ->get()
            ->map(fn (UserAddress $ua) => $this->data->addressData($ua))
            ->all();

        return $this->render($request, 'storefront/checkout', [
            'items' => $payload['lines'],
            'addresses' => $addresses,
            'stores' => $this->data->publicStores()
                ->map(fn (Store $s) => $this->data->storeCard($s))
                ->all(),
        ]);
    }

    public function buyNow(Request $request): RedirectResponse
    {
        // Add (or reuse) the item, then land on checkout.
        app(CartController::class)->store($request);

        if (session()->has('error')) {
            return redirect('/cart');
        }

        return redirect('/checkout');
    }

    public function place(CheckoutRequest $request): RedirectResponse
    {
        $user = $request->user();
        $cart = $this->context->currentCart($request);

        if ($cart === null || $cart->items()->count() === 0) {
            return redirect('/cart')->with('error', 'Your cart is empty.');
        }

        $deliveryMethod = $request->string('delivery_method')->toString();
        $paymentMethod = $request->string('payment_method')->toString();

        // Resolve the delivery address (must belong to the shopper).
        $userAddress = null;
        if ($deliveryMethod === 'delivery') {
            $userAddress = UserAddress::query()
                ->where('user_id', $user->id)
                ->where('id', $request->integer('address_id'))
                ->with('address')
                ->first();
            if ($userAddress === null) {
                throw ValidationException::withMessages([
                    'address_id' => 'Please choose a delivery address.',
                ]);
            }
        }

        // Fulfilment store: the pickup store, or for delivery the store
        // in the delivery city when one exists, else the first store.
        if ($deliveryMethod === 'pickup') {
            $store = Store::query()->where('is_active', true)->where('is_public', true)
                ->find($request->integer('store_id'));
            if ($store === null) {
                throw ValidationException::withMessages([
                    'store_id' => 'Please choose a pickup store.',
                ]);
            }
        } else {
            $city = $userAddress->address?->city;
            $store = Store::query()->where('is_active', true)->where('is_public', true)
                ->when($city, fn ($q) => $q->whereHas('address', fn ($a) => $a->where('city', $city)))
                ->orderBy('id')
                ->first()
                ?? Store::query()->where('is_active', true)->where('is_public', true)->orderBy('id')->first();
            if ($store === null) {
                return redirect('/cart')->with('error', 'No store is available to fulfil orders right now.');
            }
        }

        $order = DB::transaction(function () use ($request, $user, $cart, $deliveryMethod, $paymentMethod, $userAddress, $store) {
            $items = $cart->items()
                ->with(['productVariant.product.brand', 'productVariant.product.category', 'stockUnit'])
                ->lockForUpdate()
                ->get();

            if ($items->isEmpty()) {
                throw ValidationException::withMessages(['cart' => 'Your cart is empty.']);
            }

            $availability = $this->data->availabilityByVariant($items->pluck('product_variant_id')->unique()->all());

            $subtotal = 0.0;
            $discount = 0.0;
            $prepared = [];

            foreach ($items as $item) {
                $variant = $item->productVariant;
                $product = $variant?->product;
                if ($variant === null || $product === null || ! $variant->is_active || ! $product->is_active) {
                    throw ValidationException::withMessages([
                        'cart' => 'One of the items in your cart is no longer available. Please review your cart.',
                    ]);
                }

                if ($item->stock_unit_id !== null) {
                    $unit = $item->stockUnit;
                    // The unit must still be available AND not held by
                    // another shopper's live order reservation (two carts
                    // can pin the same unit; the first order wins).
                    $heldByAnother = StockReservation::query()
                        ->where('stock_unit_id', $item->stock_unit_id)
                        ->where('status', 'active')
                        ->where('expires_at', '>', now())
                        ->exists();
                    if ($unit === null || $unit->status !== 'available' || $heldByAnother) {
                        throw ValidationException::withMessages([
                            'cart' => $product->name.' just went out of stock. Please review your cart.',
                        ]);
                    }
                } elseif (($availability[$variant->id] ?? 0) < $item->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => 'Only '.($availability[$variant->id] ?? 0).' × '.$product->name.' left in stock. Please review your cart.',
                    ]);
                }

                $price = (float) $item->unit_price;
                $strike = max((float) $variant->mrp, (float) $variant->compare_price);
                $subtotal += $price * $item->quantity;
                if ($strike > $price) {
                    $discount += ($strike - $price) * $item->quantity;
                }

                $prepared[] = [
                    'item' => $item,
                    'variant' => $variant,
                    'product' => $product,
                    'price' => $price,
                    'strike' => $strike > $price ? $strike : $price,
                ];
            }

            $deliveryFee = $deliveryMethod === 'pickup'
                ? 0.0
                : ($subtotal >= self::FREE_DELIVERY_ABOVE ? 0.0 : self::DELIVERY_FEE);

            // The customer this order belongs to (keyed by mobile).
            $contactName = $userAddress?->recipient_name ?? $user->name;
            $contactPhone = $userAddress?->recipient_phone ?? (string) $user->mobile;
            if ($contactPhone === '') {
                throw ValidationException::withMessages([
                    'phone' => 'Add your mobile number to your profile before placing an order.',
                ]);
            }
            $customer = $this->context->ensureCustomer($user, $contactName, $contactPhone);

            $addressSnapshot = $userAddress !== null ? [
                'name' => $userAddress->recipient_name,
                'phone' => $userAddress->recipient_phone,
                'line1' => $userAddress->address?->line1,
                'line2' => $userAddress->address?->line2,
                'landmark' => $userAddress->address?->village_or_area,
                'city' => $userAddress->address?->city,
                'state' => $userAddress->address?->state,
                'pincode' => $userAddress->address?->postal_code,
                'type' => $userAddress->type,
            ] : [
                'name' => $user->name,
                'phone' => $contactPhone,
                'line1' => null,
                'line2' => null,
                'landmark' => null,
                'city' => null,
                'state' => null,
                'pincode' => null,
                'type' => 'pickup',
            ];

            $order = Order::create([
                // Unique placeholder (order_number is UNIQUE); replaced by
                // the final MB-number right below, once the id exists.
                'order_number' => 'TMP-'.str()->random(16),
                'cart_id' => $cart->id,
                'store_id' => $store->id,
                'customer_id' => $customer->id,
                'status' => 'placed',
                'payment_status' => 'pending',
                'payment_method' => $paymentMethod,
                'delivery_method' => $deliveryMethod,
                'subtotal' => round($subtotal, 2),
                'discount_total' => round($discount, 2),
                'tax_total' => 0, // shelf prices are GST-inclusive in this business
                'shipping_total' => $deliveryFee,
                'grand_total' => round($subtotal + $deliveryFee, 2),
                'address_id' => $userAddress?->address_id,
                'address_snapshot' => $addressSnapshot,
                'placed_at' => now(),
                'created_by' => $user->id,
            ]);
            $order->forceFill(['order_number' => 'MB'.str_pad((string) $order->id, 6, '0', STR_PAD_LEFT)])->save();

            foreach ($prepared as $row) {
                $item = $row['item'];
                $variant = $row['variant'];
                $product = $row['product'];

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_variant_id' => $variant->id,
                    'manual_item_name' => $product->name,
                    'quantity' => $item->quantity,
                    'unit_price' => $row['price'],
                    'tax_pct' => 0,
                    'tax_amount' => 0,
                    'discount' => round(max(0, $row['strike'] - $row['price']) * $item->quantity, 2),
                    'line_total' => round($row['price'] * $item->quantity, 2),
                    'stock_unit_id' => $item->stock_unit_id,
                    'product_snapshot' => [
                        'product_id' => $product->id,
                        'name' => $product->name,
                        'brand' => $product->brand?->name,
                        'image' => $this->data->productImageUrl(
                            $product->images()->orderByDesc('is_primary')->orderBy('sort_order')->first()
                        ),
                        'variant_name' => $variant->variant_name,
                        'mrp' => $row['strike'],
                        'condition' => $item->stockUnit
                            ? (strtoupper((string) $item->stockUnit->device_condition) !== 'NEW' ? 'used' : 'new')
                            : null,
                    ],
                ]);

                StockReservation::create([
                    'store_id' => $store->id,
                    'product_variant_id' => $variant->id,
                    'stock_unit_id' => $item->stock_unit_id,
                    'quantity' => $item->quantity,
                    'reference_type' => Order::class,
                    'reference_id' => $order->id,
                    'status' => 'active',
                    'expires_at' => now()->addHours(self::RESERVATION_HOURS),
                ]);
            }

            $cart->forceFill(['status' => 'converted'])->save();

            return $order;
        });

        return redirect('/checkout/success')
            ->with('order_number', $order->order_number);
    }

    public function success(Request $request): Response|RedirectResponse
    {
        $customer = $this->context->customerFor($request->user());

        $order = null;
        if (session()->has('order_number') && $customer !== null) {
            $order = Order::query()
                ->where('order_number', session('order_number'))
                ->where('customer_id', $customer->id)
                ->first();
        }
        if ($order === null && $customer !== null) {
            $order = Order::query()
                ->where('customer_id', $customer->id)
                ->latest('id')
                ->first();
        }
        if ($order === null) {
            return redirect('/orders');
        }

        return $this->render($request, 'storefront/order-success', [
            'order' => $this->data->orderData($order),
        ]);
    }
}
