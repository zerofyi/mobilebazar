import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { ACTIVE_STATUSES, COMMERCE_ENDPOINTS } from '@/config/commerce';
import { formatDate } from '@/lib/date';
import { formatPrice } from '@/lib/format';
import type { Order } from '@/types/commerce';

import { AppImage } from './app-image';
import { LiftCard } from './lift-card';
import { OrderStatusBadge } from './order-status-badge';

type OrderCardProps = { order: Order };

export function OrderCard({ order }: OrderCardProps) {
    const shown = order.items.slice(0, 3);
    const extra = order.items.length - shown.length;
    const count = order.items.reduce((n, i) => n + i.quantity, 0);
    const active = ACTIVE_STATUSES.includes(order.status);

    return (
        <LiftCard className="rounded-2xl">
            <Card className="gap-0 overflow-hidden rounded-2xl p-0 shadow-none">
                <Link href={`${COMMERCE_ENDPOINTS.orders}/${order.id}`} className="block p-4">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-sm font-semibold">Order #{order.number}</p>
                            <p className="text-muted-foreground text-xs">Placed on {formatDate(order.placedAt)}</p>
                        </div>
                        <OrderStatusBadge status={order.status} />
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                        {shown.map((item) => (
                            <span key={item.id} className="bg-muted flex size-14 items-center justify-center overflow-hidden rounded-xl">
                                <AppImage src={item.image} alt={item.name} className="size-full object-cover" />
                            </span>
                        ))}
                        {extra > 0 && (
                            <span className="bg-muted text-muted-foreground flex size-14 items-center justify-center rounded-xl text-xs font-medium">
                                +{extra}
                            </span>
                        )}
                    </div>

                    {active && order.expectedBy && (
                        <p className="mt-3 text-xs font-medium text-green-600">Arriving by {formatDate(order.expectedBy)}</p>
                    )}

                    <div className="mt-3 flex items-center justify-between border-t pt-3">
                        <div>
                            <p className="text-muted-foreground text-xs">
                                {count} {count === 1 ? 'item' : 'items'}
                            </p>
                            <p className="font-semibold">{formatPrice(order.total)}</p>
                        </div>
                        <span className="text-primary flex items-center gap-0.5 text-sm font-medium">
                            View details
                            <ChevronRight className="size-4" />
                        </span>
                    </div>
                </Link>
            </Card>
        </LiftCard>
    );
}