import { Truck } from 'lucide-react';
import type { ReactNode } from 'react';

import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CART_RULES } from '@/config/storefront';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';

import { AnimatedNumber } from './animated-number';

export type PriceTone = 'default' | 'green';

export function PriceRow({ label, value, tone = 'default' }: { label: string; value: ReactNode; tone?: PriceTone }) {
    return (
        <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted-foreground">{label}</span>
            <span className={cn('text-right font-medium', tone === 'green' && 'text-green-600')}>{value}</span>
        </div>
    );
}

type PriceSummaryProps = {
    mrpTotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    /** "Price (N items)" label; plain "Price" when omitted. */
    count?: number;
    /** Subtotal, for the free-delivery progress bar. */
    subtotal?: number;
    /** How much more to add for free delivery (0 when already free). */
    toFreeDelivery?: number;
    /** Show the free-delivery banner and the "You will save" line (cart/checkout). Pass false for pickup. */
    showFreeDeliveryBanner?: boolean;
    /** Show the "You will save" line. */
    showSavings?: boolean;
    /** Heading; when set, the rows render inside a Card with this heading. */
    title?: string;
    /** Checkout button etc. */
    action?: ReactNode;
    className?: string;
};

/**
 * Price rows for a cart or a finished order. With `title` it renders as the
 * "Order summary" card (cart/checkout); without it, bare rows (order detail).
 */
export function PriceSummary({
    mrpTotal,
    discount,
    deliveryFee,
    total,
    count,
    subtotal,
    toFreeDelivery,
    showFreeDeliveryBanner = false,
    showSavings = false,
    title,
    action,
    className,
}: PriceSummaryProps) {
    const body = (
        <>
            {showFreeDeliveryBanner && toFreeDelivery !== undefined && (
                <div className="bg-muted/60 rounded-xl p-3">
                    <p className="flex items-center gap-2 text-xs font-medium">
                        <Truck className="text-primary size-4" />
                        {toFreeDelivery > 0
                            ? `Add ${formatPrice(toFreeDelivery)} more for free delivery`
                            : 'You get free delivery'}
                    </p>
                    <Progress
                        value={Math.min(100, ((subtotal ?? mrpTotal) / CART_RULES.freeDeliveryAbove) * 100)}
                        className="mt-2 h-1.5"
                    />
                </div>
            )}

            <div className="space-y-2.5">
                <PriceRow
                    label={count !== undefined ? `Price (${count} items)` : 'Price'}
                    value={<AnimatedNumber value={mrpTotal} />}
                />
                {discount > 0 && (
                    <PriceRow
                        label="Discount"
                        tone="green"
                        value={<AnimatedNumber value={discount} format={(n) => `- ${formatPrice(n)}`} />}
                    />
                )}
                <PriceRow
                    label="Delivery"
                    tone={deliveryFee === 0 ? 'green' : undefined}
                    value={deliveryFee === 0 ? 'Free' : <AnimatedNumber value={deliveryFee} />}
                />
            </div>

            <div className={cn('flex items-center justify-between border-t', title ? 'pt-4' : 'pt-3')}>
                <span className="font-semibold">Total</span>
                <span className={cn('font-semibold tracking-tight', title ? 'text-xl' : 'text-lg')}>
                    <AnimatedNumber value={total} />
                </span>
            </div>

            {showSavings && discount > 0 && (
                <p className="-mt-2 rounded-lg bg-green-600/10 px-3 py-2 text-center text-xs font-medium text-green-700 dark:text-green-400">
                    <AnimatedNumber
                        value={discount}
                        format={(n) => `You will save ${formatPrice(n)} on this order`}
                    />
                </p>
            )}

            {action}
        </>
    );

    if (title) {
        return (
            <Card className={cn('gap-4 rounded-2xl p-4 shadow-none md:p-5', className)}>
                <h2 className="text-base font-semibold">{title}</h2>
                {body}
            </Card>
        );
    }

    return <div className={cn('space-y-2.5', className)}>{body}</div>;
}
