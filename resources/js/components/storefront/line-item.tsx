import { Link } from '@inertiajs/react';

import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';

import { AppImage } from './app-image';

type LineItemProps = {
    name: string;
    href?: string;
    image?: string | null;
    brand?: string | null;
    quantity: number;
    /** Price of ONE unit. The total for the line is shown. */
    price: number;
    condition?: 'new' | 'used' | null;
    variant?: string | null;
    className?: string;
};

/** Compact product row: used in checkout, order details and success page. */
export function LineItem({ name, href, image, brand, quantity, price, condition, variant, className }: LineItemProps) {
    const thumb = (
        <span className="bg-muted flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl">
            <AppImage src={image} alt={name} className="size-full object-cover" />
        </span>
    );

    const meta = [
        `Qty ${quantity}`,
        variant,
        condition ? (condition === 'used' ? 'Used' : 'New') : null,
    ]
        .filter(Boolean)
        .join(' · ');

    return (
        <div className={cn('flex gap-3', className)}>
            {href ? (
                <Link href={href} tabIndex={-1} aria-hidden>
                    {thumb}
                </Link>
            ) : (
                thumb
            )}
            <div className="min-w-0 flex-1">
                {brand && (
                    <p className="text-muted-foreground text-[10px] font-medium tracking-wider uppercase">{brand}</p>
                )}
                {href ? (
                    <Link href={href} className="line-clamp-2 text-sm leading-5 font-medium">
                        {name}
                    </Link>
                ) : (
                    <p className="line-clamp-2 text-sm leading-5 font-medium">{name}</p>
                )}
                <p className="text-muted-foreground mt-0.5 text-xs">{meta}</p>
            </div>
            <p className="shrink-0 text-sm font-semibold">{formatPrice(price * quantity)}</p>
        </div>
    );
}