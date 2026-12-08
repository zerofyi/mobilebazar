import type { Product } from '@/types/storefront';

import { HorizontalScroller } from './horizontal-scroller';
import { ProductCard } from './product-card';
import { SectionHeader } from './section-header';

type ProductRailProps = {
    title: string;
    href?: string;
    products: Product[];
    showAddToCart?: boolean;
};

/** Titled, swipeable row of product cards. */
export function ProductRail({ title, href, products, showAddToCart = true }: ProductRailProps) {
    if (products.length === 0) return null;

    return (
        <section aria-label={title}>
            <SectionHeader title={title} href={href} />
            <HorizontalScroller roomy>
                {products.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                        showAddToCart={showAddToCart}
                        className="w-[44%] max-w-56 min-w-40 shrink-0 md:w-56"
                    />
                ))}
            </HorizontalScroller>
        </section>
    );
}