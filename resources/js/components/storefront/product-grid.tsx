import type { Product } from '@/types/storefront';

import { ProductCard } from './product-card';
import { SectionHeader } from './section-header';

type ProductGridProps = {
    title?: string;
    href?: string;
    products: Product[];
    showAddToCart?: boolean;
};

/** 2 columns on phones, growing on larger screens. Reuse for listing/search pages. */
export function ProductGrid({ title, href, products, showAddToCart = true }: ProductGridProps) {
    if (products.length === 0) return null;

    return (
        <section aria-label={title}>
            {title && <SectionHeader title={title} href={href} />}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4 lg:grid-cols-5 xl:grid-cols-6">
                {products.map((product) => (
                    <ProductCard key={product.id} product={product} showAddToCart={showAddToCart} />
                ))}
            </div>
        </section>
    );
}