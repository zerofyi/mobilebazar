import { discountPercent, formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';

type PriceTagProps = {
    price: number;
    mrp?: number | null;
    size?: 'sm' | 'md' | 'lg';
    /** Adds a "You save ₹X" line. */
    showSavings?: boolean;
    className?: string;
};

const PRICE_SIZE = { sm: 'text-sm', md: 'text-lg', lg: 'text-3xl' } as const;

export function PriceTag({ price, mrp, size = 'md', showSavings = false, className }: PriceTagProps) {
    const off = discountPercent(price, mrp);

    return (
        <div className={className}>
            <div className="flex flex-wrap items-baseline gap-x-2">
                <span className={cn('font-semibold tracking-tight', PRICE_SIZE[size])}>{formatPrice(price)}</span>
                {off > 0 && (
                    <>
                        <span className={cn('text-muted-foreground line-through', size === 'lg' ? 'text-base' : 'text-xs')}>
                            {formatPrice(mrp!)}
                        </span>
                        <span className={cn('font-medium text-green-600', size === 'lg' ? 'text-base' : 'text-xs')}>
                            {off}% off
                        </span>
                    </>
                )}
            </div>
            {showSavings && off > 0 && (
                <p className="mt-1 text-sm font-medium text-green-600">You save {formatPrice(mrp! - price)}</p>
            )}
        </div>
    );
}