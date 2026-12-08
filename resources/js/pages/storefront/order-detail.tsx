import { Head, Link } from '@inertiajs/react';
import { HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { CANCELLABLE, COMMERCE_ENDPOINTS, paymentLabel } from '@/config/commerce';
import { useAccountActions } from '@/hooks/use-account-actions';
import FocusLayout from '@/layouts/focus-layout';
import type { Order, OrderStatus } from '@/types/commerce';

import { Breadcrumbs } from '@/components/storefront/breadcrumbs';
import { CommerceLayout } from '@/components/storefront/commerce-layout';
import { ConfirmDialog } from '@/components/storefront/confirm-dialog';
import { DeliveryDestination } from '@/components/storefront/delivery-destination';
import { OrderItemsList } from '@/components/storefront/order-items-list';
import { OrderStatusHeader } from '@/components/storefront/order-status-header';
import { OrderTimeline } from '@/components/storefront/order-timeline';
import { PageHeading } from '@/components/storefront/page-heading';
import { Panel } from '@/components/storefront/panel';
import { PriceSummary } from '@/components/storefront/price-summary';

type OrderDetailProps = { order: Order; canReturn?: boolean };

export default function OrderDetailPage({ order, canReturn = false }: OrderDetailProps) {

    const { cancelOrder } = useAccountActions();
    const [status, setStatus] = useState<OrderStatus>(order.status);
    const [cancelOpen, setCancelOpen] = useState(false);
    // stamped once, when the order is cancelled — not on every render
    const [cancelledAt, setCancelledAt] = useState<string | null>(null);

    useEffect(() => setStatus(order.status), [order.status]);

    const cancelled = status === 'cancelled';
    const canCancel = CANCELLABLE.includes(status);
    const isPickup = order.deliveryMethod === 'pickup';

    const handleCancel = () =>
        cancelOrder(order.id, () => {
            setStatus('cancelled');
            setCancelledAt(new Date().toISOString());
            setCancelOpen(false);
        });

    const timelineSteps = useMemo(
        () =>
            cancelled && order.status !== 'cancelled' && cancelledAt
                ? [
                      ...order.timeline.filter((s) => s.at),
                      { label: 'Order cancelled', description: 'Refund will be processed shortly', at: cancelledAt },
                  ]
                : order.timeline,
        [cancelled, order.status, order.timeline, cancelledAt],
    );

    return (
        <FocusLayout title={`Order #${order.number}`} backHref={COMMERCE_ENDPOINTS.orders}>
            <Head title={`Order #${order.number} - Mobile Bazar`} />

            <div className="flex flex-col gap-5">
                <Breadcrumbs
                    items={[
                        { label: 'Account', href: '/account' },
                        { label: 'My orders', href: COMMERCE_ENDPOINTS.orders },
                        { label: `#${order.number}` },
                    ]}
                />

                <PageHeading title={`Order #${order.number}`} desktopOnly />

                {/* Placed date + status (all screens) */}
                <OrderStatusHeader order={{ ...order, status }} />

                <CommerceLayout
                    sidebar={
                        <>
                            <Panel title={isPickup ? 'Pick-up store' : 'Delivery address'}>
                                <DeliveryDestination order={order} />
                            </Panel>

                            <Panel title="Payment">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">{paymentLabel(order.paymentMethod)}</span>
                                    <span className="font-medium capitalize">{order.paymentStatus}</span>
                                </div>
                                <PriceSummary
                                    mrpTotal={order.mrpTotal}
                                    discount={order.discount}
                                    deliveryFee={order.deliveryFee}
                                    total={order.total}
                                />
                            </Panel>

                            <div className="grid gap-2.5">
                                {/* only for delivered orders */}
                                {status === 'delivered' && canReturn && (
                                    <Button asChild className="h-11 rounded-full">
                                        <Link href={`/orders/${order.id}/return`}>
                                            <RotateCcw className="size-4" />
                                            Return or replace
                                        </Link>
                                    </Button>
                                )}

                                <Button asChild variant="outline" className="h-11 rounded-full">
                                    <Link href="/support">
                                        <HelpCircle className="size-4" />
                                        Need help with this order?
                                    </Link>
                                </Button>

                                {canCancel && (
                                    <>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            className="text-destructive hover:text-destructive h-11 rounded-full"
                                            onClick={() => setCancelOpen(true)}
                                        >
                                            <XCircle className="size-4" />
                                            Cancel order
                                        </Button>
                                        <ConfirmDialog
                                            open={cancelOpen}
                                            onOpenChange={setCancelOpen}
                                            title="Cancel this order?"
                                            description="This cannot be undone. If you have already paid, the refund goes back to your original payment method."
                                            confirmLabel="Yes, cancel it"
                                            cancelLabel="Keep order"
                                            onConfirm={handleCancel}
                                            destructive
                                        />
                                    </>
                                )}
                            </div>
                        </>
                    }
                >
                    {/* Left */}
                    <div className="flex flex-col gap-4">
                        <Panel title={cancelled ? 'Order cancelled' : 'Order status'}>
                            <OrderTimeline steps={timelineSteps} />
                        </Panel>

                        <Panel>
                            <OrderItemsList items={order.items} />
                        </Panel>
                    </div>
                </CommerceLayout>
            </div>
        </FocusLayout>
    );
}
