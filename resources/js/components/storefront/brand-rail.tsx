import type { Brand } from '@/types/storefront';

import { BrandCard } from './brand-card';
import { HorizontalScroller } from './horizontal-scroller';
import { SectionHeader } from './section-header';

export type { Brand };

type BrandRailProps = {
    title?: string;
    href?: string;
    brands: Brand[];
};

export function BrandRail({ title = 'Shop by brand', href, brands }: BrandRailProps) {
    if (brands.length === 0) return null;

    return (
        <section aria-label={title}>
            <SectionHeader title={title} href={href} />
            <HorizontalScroller className="gap-3 md:gap-4">
                {brands.map((brand) => (
                    <BrandCard key={brand.name} brand={brand} className="w-28 shrink-0 md:w-36 md:p-5" />
                ))}
            </HorizontalScroller>
        </section>
    );
}