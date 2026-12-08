import { Head, Link } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PAYMENT_FAILED } from '@/config/info';
import FocusLayout from '@/layouts/focus-layout';
import { formatPrice } from '@/lib/format';
import type { Order } from '@/types/commerce';

import { FailureMark } from '@/components/storefront/failure-mark';
import { OutcomeHero } from '@/components/storefront/outcome-hero';
import { PriceRow } from '@/components/storefront/price-summary';

type PaymentFailedPageProps = {
    order?: Pick<Order, 'number' | 'total'>;
    /** Message from the payment gateway, if it sent one. */
    reason?: string | null;
};

export default function PaymentFailedPage({ order, reason = null }: PaymentFailedPageProps) {
    return (
        <FocusLayout title="Payment failed" backHref="/cart" showBack={false} desktopHeader="minimal" desktopLabel="Payment">
            <Head title="Payment failed - Mobile Bazar" />

            <OutcomeHero
                mark={<FailureMark />}
                title="Payment did not go through"
                description={
                    <>
                        {reason ?? 'Your payment could not be completed.'} {PAYMENT_FAILED.refundNote}
                    </>
                }
                summary={
                    order ? (
                        <Card className="w-full gap-2.5 rounded-2xl p-4 text-left shadow-none">
                            <PriceRow label="Order number" value={`#${order.number}`} />
                            <PriceRow label="Amount" value={formatPrice(order.total)} />
                        </Card>
                    ) : undefined
                }
                actions={
                    <div className="grid w-full gap-3">
                        <Button asChild className="h-12 rounded-full text-base">
                            <Link href="/checkout">Try payment again</Link>
                        </Button>
                        <Button asChild variant="outline" className="h-12 rounded-full text-base">
                            <Link href="/cart">Back to cart</Link>
                        </Button>
                        <Button asChild variant="ghost" className="rounded-full">
                            <Link href="/support">Need help?</Link>
                        </Button>
                    </div>
                }
            />
        </FocusLayout>
    );
}
