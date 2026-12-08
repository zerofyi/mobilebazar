import { Head, Link } from '@inertiajs/react';
import { MapPin, Store as StoreIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Card } from '@/components/ui/card';
import { paymentLabel } from '@/config/commerce';
import FocusLayout from '@/layouts/focus-layout';
import { formatDate } from '@/lib/date';
import { formatPrice } from '@/lib/format';
import type { Order } from '@/types/commerce';

import { Confetti } from '@/components/storefront/confetti';
import { DeliveryDestination } from '@/components/storefront/delivery-destination';
import { LineItem } from '@/components/storefront/line-item';
import { OutcomeHero } from '@/components/storefront/outcome-hero';
import { PriceRow } from '@/components/storefront/price-summary';
import { SplitActions } from '@/components/storefront/split-actions';
import { SuccessCheck } from '@/components/storefront/success-check';

type OrderSuccessProps = { order: Order };

export default function OrderSuccessPage({ order }: OrderSuccessProps) {
    const isPickup = order.deliveryMethod === 'pickup';
    const hasDestination = isPickup ? !!order.store : !!order.address;

    // Confetti plays once per order, not again if the page is reloaded
    const storageKey = `mb_celebrated_${order.number}`;
    const [celebrate] = useState(() => {
        try {
            return window.sessionStorage.getItem(storageKey) === null;
        } catch {
            return true;
        }
    });

    useEffect(() => {
        try {
            window.sessionStorage.setItem(storageKey, '1');
        } catch {
            /* private mode: confetti may play again, which is harmless */
        }
    }, [storageKey]);

    return (
        <FocusLayout
            title="Order placed"
            backHref="/"
            showBack={false}
            desktopHeader="minimal"
            desktopLabel="Order confirmed"
        >
            <Head title="Order placed - Mobile Bazar" />

            <OutcomeHero
                mark={
                    <>
                        <SuccessCheck />
                        {celebrate && <Confetti />}
                    </>
                }
                title="Order placed!"
                description="Thank you for shopping with Mobile Bazar. We have sent the details to you."
                summary={
                    <Card className="w-full gap-4 rounded-2xl p-4 text-left shadow-none md:p-5">
                        <div className="space-y-2.5">
                            <PriceRow label="Order number" value={`#${order.number}`} />
                            <PriceRow label="Placed on" value={formatDate(order.placedAt)} />
                            <PriceRow label="Payment" value={paymentLabel(order.paymentMethod)} />
                            <PriceRow label="Total" value={formatPrice(order.total)} />
                            {order.expectedBy && (
                                <PriceRow
                                    label={isPickup ? 'Ready for pick-up' : 'Arriving by'}
                                    value={formatDate(order.expectedBy)}
                                />
                            )}
                        </div>

                        {hasDestination ? (
                            <div className="bg-muted/60 rounded-xl p-3 text-sm">
                                <DeliveryDestination order={order} />
                            </div>
                        ) : (
                            <div className="bg-muted/60 flex items-start gap-2.5 rounded-xl p-3 text-sm">
                                {isPickup ? (
                                    <StoreIcon className="text-primary mt-0.5 size-4 shrink-0" />
                                ) : (
                                    <MapPin className="text-primary mt-0.5 size-4 shrink-0" />
                                )}
                                <p className="text-muted-foreground leading-snug">We will update you when it ships</p>
                            </div>
                        )}

                        <div className="space-y-4 border-t pt-4">
                            {order.items.map((item) => (
                                <LineItem key={item.id} {...item} />
                            ))}
                        </div>
                    </Card>
                }
                actions={
                    <SplitActions
                        secondary={<Link href="/products">Continue shopping</Link>}
                        primary={<Link href="/track-order">Track order</Link>}
                    />
                }
            />
        </FocusLayout>
    );
}
