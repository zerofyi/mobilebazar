import { Link } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { CartLine } from '@/types/storefront';

import { AppImage } from './app-image';
import { PriceTag } from './price-tag';
import { QuantityStepper } from './quantity-stepper';

type CartItemRowProps = {
    line: CartLine;
    onQuantityChange: (lineId: number, quantity: number) => void;
    onRemove: (lineId: number) => void;
};

export function CartItemRow({ line, onQuantityChange, onRemove }: CartItemRowProps) {
    const { product } = line;
    const max = line.maxQuantity ?? 10;
    const variant = [line.color, line.storage].filter(Boolean).join(' · ');

    return (
        <article className="flex gap-3 p-3 md:gap-4 md:p-4">
            <Link
                href={product.href}
                className="bg-muted size-24 shrink-0 overflow-hidden rounded-xl md:size-28"
            >
                <AppImage src={product.image} alt={product.name} className="size-full object-cover" />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        {product.brand && (
                            <p className="text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
                                {product.brand}
                            </p>
                        )}
                        <Link href={product.href} className="line-clamp-2 text-sm leading-5 font-medium">
                            {product.name}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            {product.condition && (
                                <span
                                    className={cn(
                                        'rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase',
                                        product.condition === 'new'
                                            ? 'bg-green-600/10 text-green-700 dark:text-green-400'
                                            : 'bg-amber-400/20 text-amber-700 dark:text-amber-400',
                                    )}
                                >
                                    {product.condition}
                                </span>
                            )}
                            {variant && <span className="text-muted-foreground text-xs">{variant}</span>}
                        </div>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${product.name}`}
                        onClick={() => onRemove(line.id)}
                        className="text-muted-foreground hover:text-destructive -mt-1 -mr-2 size-8 shrink-0 rounded-full"
                    >
                        <Trash2 className="size-4" />
                    </Button>
                </div>

                <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                    {max > 1 ? (
                        <QuantityStepper
                            value={line.quantity}
                            max={max}
                            onChange={(q) => onQuantityChange(line.id, q)}
                        />
                    ) : (
                        <span className="text-muted-foreground text-xs">Single unit</span>
                    )}
                    <PriceTag price={product.price * line.quantity} mrp={product.mrp ? product.mrp * line.quantity : null} />
                </div>
            </div>
        </article>
    );
}