import { Link } from '@inertiajs/react';
import { Star } from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { formatCompact } from '@/lib/format';
import type { ProductDetail } from '@/types/storefront';

function Chip({ children }: { children: ReactNode }) {
    return (
        <Badge variant="outline" className="h-8 gap-1.5 rounded-full px-3 text-xs font-medium sm:text-sm">
            {children}
        </Badge>
    );
}

type ProductFactChipsProps = {
    product: ProductDetail;
};

/** Stock, condition, battery and rating chips under the price on the product page. */
export function ProductFactChips({ product }: ProductFactChipsProps) {
    const outOfStock = product.stock === 0;
    const lowStock = product.stock != null && product.stock > 0 && product.stock <= 3;

    return (
        <div className="flex flex-wrap gap-2">
            {outOfStock && <Chip>Out of stock</Chip>}
            {lowStock && <Chip>{product.stock} left</Chip>}
            {product.condition && (
                <Chip>
                    {product.condition === 'used'
                        ? `Used${product.grade ? ` · ${product.grade}` : ''}`
                        : 'New'}
                </Chip>
            )}
            {product.batteryHealth != null && <Chip>Battery {product.batteryHealth}%</Chip>}

            {/* The rating chip opens the reviews page */}
            {product.rating != null && (
                <Link href={`/products/${product.id}/reviews`} aria-label="See all reviews">
                    <Chip>
                        <Star className="size-4 fill-amber-400 text-amber-400" />
                        {product.rating.toFixed(1)}
                        {product.reviews != null && (
                            <span className="text-muted-foreground font-normal">
                                ({formatCompact(product.reviews)} reviews)
                            </span>
                        )}
                    </Chip>
                </Link>
            )}
        </div>
    );
}
