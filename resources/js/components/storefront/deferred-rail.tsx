import type { ReactNode } from 'react';

import { DeferredSection } from './deferred-section';
import { ProductGridSkeleton, ProductRailSkeleton } from './product-skeletons';
import {
    BrandRailSkeleton,
    StoreRailSkeleton,
    TestimonialRailSkeleton,
} from './section-skeletons';

type DeferredRailProps = {
    /** Name(s) of the deferred Inertia prop(s) this section needs. */
    data: string | string[];
    children: ReactNode;
    /** Which skeleton matches the section. Defaults to the product rail. */
    kind?: 'rail' | 'store' | 'brand' | 'testimonial';
};

const RAIL_SKELETONS = {
    rail: <ProductRailSkeleton />,
    store: <StoreRailSkeleton />,
    brand: <BrandRailSkeleton />,
    testimonial: <TestimonialRailSkeleton />,
} as const;

/** DeferredSection + its matching rail skeleton, as one component. */
export function DeferredRail({ data, children, kind = 'rail' }: DeferredRailProps) {
    return (
        <DeferredSection data={data} fallback={RAIL_SKELETONS[kind]}>
            {children}
        </DeferredSection>
    );
}

type DeferredGridProps = {
    /** Name(s) of the deferred Inertia prop(s) this section needs. */
    data: string | string[];
    children: ReactNode;
};

/** DeferredSection + the product grid skeleton, as one component. */
export function DeferredGrid({ data, children }: DeferredGridProps) {
    return (
        <DeferredSection data={data} fallback={<ProductGridSkeleton />}>
            {children}
        </DeferredSection>
    );
}
