import { formatDate } from '@/lib/date';
import type { Order } from '@/types/commerce';

import { OrderStatusBadge } from './order-status-badge';

/** Terminal statuses never show an expected-by date. */
const HIDE_EXPECTED_BY: Order['status'][] = ['delivered', 'cancelled', 'returned'];

/** "Placed on" + status badge + expected-by, in one place. */
export function OrderStatusHeader({ order }: { order: Order }) {
    const isPickup = order.deliveryMethod === 'pickup';

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
                <p className="text-muted-foreground text-sm">Placed on {formatDate(order.placedAt)}</p>
                <OrderStatusBadge status={order.status} />
            </div>
            {order.expectedBy && !HIDE_EXPECTED_BY.includes(order.status) && (
                <p className="text-sm font-medium text-green-600">
                    {isPickup ? 'Ready for pick-up by' : 'Arriving by'} {formatDate(order.expectedBy)}
                </p>
            )}
        </div>
    );
}
