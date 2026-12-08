<?php

declare(strict_types=1);

namespace App\Http\Controllers\Storefront;

use App\Models\Order;
use App\Models\ProductReturn;
use App\Models\StockReservation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Response;

/**
 * The shopper's orders: list, detail, cancel, return request, and the
 * public track-order lookup (order number + the phone on the order).
 */
class OrderController extends StorefrontController
{
    private const ACTIVE = ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery'];

    private const CANCELLABLE = ['placed', 'confirmed'];

    private const RETURN_WINDOW_DAYS = 7;

    public function index(Request $request): Response
    {
        $customer = $this->context->customerFor($request->user());
        $filter = (string) $request->query('filter', 'all');

        $orders = Order::query()
            ->where('customer_id', $customer?->id ?? 0)
            ->when($filter === 'active', fn ($q) => $q->whereIn('status', self::ACTIVE))
            ->when($filter === 'delivered', fn ($q) => $q->where('status', 'delivered'))
            ->when($filter === 'cancelled', fn ($q) => $q->whereIn('status', ['cancelled', 'returned']))
            ->with(['items', 'store.address', 'statusLogs'])
            ->latest('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Order $o) => $this->data->orderData($o));

        return $this->render($request, 'storefront/orders', [
            'orders' => $orders,
            'filter' => $filter,
        ]);
    }

    public function show(Request $request, int $id): Response
    {
        $order = $this->ownOrder($request, $id);

        return $this->render($request, 'storefront/order-detail', [
            'order' => $this->data->orderData($order),
            'canCancel' => in_array($order->status, self::CANCELLABLE, true),
            'canReturn' => $this->canReturn($order),
        ]);
    }

    public function cancel(Request $request, int $id): RedirectResponse
    {
        $order = $this->ownOrder($request, $id);

        if (! in_array($order->status, self::CANCELLABLE, true)) {
            return back()->with('error', 'This order can no longer be cancelled.');
        }

        DB::transaction(function () use ($order, $request) {
            $from = $order->status;
            $order->forceFill(['status' => 'cancelled'])->save();
            $order->statusLogs()->create([
                'from_status' => $from,
                'to_status' => 'cancelled',
                'note' => 'Cancelled by the customer',
                'changed_by' => $request->user()->id,
            ]);
            StockReservation::query()
                ->where('reference_type', Order::class)
                ->where('reference_id', $order->id)
                ->where('status', 'active')
                ->update(['status' => 'cancelled']);
        });

        return back()->with('success', 'Order cancelled.');
    }

    public function returnForm(Request $request, int $id): Response
    {
        $order = $this->ownOrder($request, $id);

        return $this->render($request, 'storefront/return-request', [
            'order' => $this->data->orderData($order),
            'canReturn' => $this->canReturn($order),
        ]);
    }

    public function storeReturn(Request $request, int $id): RedirectResponse
    {
        $order = $this->ownOrder($request, $id);

        if (! $this->canReturn($order)) {
            return back()->with('error', 'This order is outside the return window.');
        }

        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*' => ['integer'],
            'reason' => ['required', 'string', 'max:100'],
            'resolution' => ['nullable', 'string', 'max:50'],
            'details' => ['nullable', 'string', 'max:1000'],
        ]);

        // The form sends option values; staff read labels.
        $reasonLabels = [
            'defective' => 'Product is not working properly',
            'damaged' => 'Arrived damaged',
            'not_as_described' => 'Not as described',
            'wrong_item' => 'Received the wrong item',
            'other' => 'Something else',
        ];
        $reason = $reasonLabels[$validated['reason']] ?? $validated['reason'];

        $selectedItems = $order->items->whereIn('id', $validated['items']);
        if ($selectedItems->isEmpty()) {
            return back()->with('error', 'Choose at least one item to return.');
        }

        $already = ProductReturn::query()
            ->where('reference_type', Order::class)
            ->where('reference_id', $order->id)
            ->whereNotIn('status', ['rejected', 'cancelled'])
            ->exists();
        if ($already) {
            return back()->with('error', 'A return has already been requested for this order.');
        }

        $return = ProductReturn::create([
            'return_number' => 'PENDING',
            'direction' => 'inward',
            'reference_type' => Order::class,
            'reference_id' => $order->id,
            'store_id' => $order->store_id,
            'customer_id' => $order->customer_id,
            'reason' => $reason,
            'status' => 'requested',
            'refund_mode' => ($validated['resolution'] ?? null) === 'refund' ? 'original_payment' : 'replacement',
            'notes' => $validated['details'] ?? null,
        ]);
        $return->forceFill(['return_number' => 'RET'.str_pad((string) $return->id, 6, '0', STR_PAD_LEFT)])->save();

        foreach ($selectedItems as $item) {
            $return->items()->create([
                'product_variant_id' => $item->product_variant_id,
                'manual_item_name' => $item->manual_item_name,
                'stock_unit_id' => $item->stock_unit_id,
                'quantity' => $item->quantity,
                'unit_amount' => $item->unit_price,
                'line_total' => $item->line_total,
            ]);
        }

        // Stay on the page: the form shows its own "request received" state.
        return back()->with('success', 'Return requested. Our store team will contact you.');
    }

    public function trackForm(Request $request): Response
    {
        return $this->render($request, 'storefront/track-order', [
            'order' => null,
            'lookedUp' => false,
        ]);
    }

    public function track(Request $request): Response|RedirectResponse
    {
        $validated = $request->validate([
            'number' => ['required', 'string', 'max:50'],
            'phone' => ['required', 'string', 'max:20'],
        ]);

        $phone = preg_replace('/\D+/', '', $validated['phone']);
        $order = Order::query()
            ->where('order_number', strtoupper(trim($validated['number'])))
            ->with(['items', 'store.address', 'statusLogs', 'customer'])
            ->first();

        $matches = $order !== null && $phone !== '' && (
            str_ends_with(preg_replace('/\D+/', '', (string) $order->customer?->phone_primary), substr($phone, -10))
            || str_ends_with(preg_replace('/\D+/', '', (string) ($order->address_snapshot['phone'] ?? '')), substr($phone, -10))
        );

        if (! $matches) {
            return $this->render($request, 'storefront/track-order', [
                'order' => null,
                'lookedUp' => true,
            ]);
        }

        return $this->render($request, 'storefront/track-order', [
            'order' => $this->data->orderData($order),
            'lookedUp' => true,
        ]);
    }

    // ------------------------------------------------------------------

    private function ownOrder(Request $request, int $id): Order
    {
        $customer = $this->context->customerFor($request->user());

        return Order::query()
            ->where('id', $id)
            ->where('customer_id', $customer?->id ?? 0)
            ->with(['items', 'store.address', 'statusLogs'])
            ->firstOrFail();
    }

    private function canReturn(Order $order): bool
    {
        if ($order->status !== 'delivered') {
            return false;
        }
        $deliveredAt = $order->statusLogs->where('to_status', 'delivered')->first()?->created_at
            ?? $order->updated_at;

        return $deliveredAt !== null && $deliveredAt->diffInDays(now()) <= self::RETURN_WINDOW_DAYS;
    }
}
