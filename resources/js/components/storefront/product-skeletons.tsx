import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

import { HorizontalScroller } from './horizontal-scroller';
import { SkeletonGroup } from './skeleton-group';

/** Same size and layout as ProductCard, so nothing jumps when it loads. */
export function ProductCardSkeleton({ className }: { className?: string }) {
    return (
        <div className={cn('bg-card overflow-hidden rounded-2xl border', className)}>
            <Skeleton className="aspect-square w-full animate-none rounded-none" />
            <div className="space-y-2.5 p-3">
                <Skeleton className="h-3 w-1/3 animate-none" />
                <div className="space-y-1.5">
                    <Skeleton className="h-4 w-full animate-none" />
                    <Skeleton className="h-4 w-4/5 animate-none" />
                </div>
                <Skeleton className="h-5 w-14 animate-none" />
                <div className="flex items-center justify-between pt-1">
                    <Skeleton className="h-5 w-24 animate-none" />
                    <Skeleton className="size-9 animate-none rounded-full" />
                </div>
            </div>
        </div>
    );
}

function SectionTitleSkeleton() {
    return (
        <div className="mb-3 flex items-center justify-between">
            <Skeleton className="h-6 w-36 animate-none" />
            <Skeleton className="h-5 w-16 animate-none" />
        </div>
    );
}

export function ProductRailSkeleton({ count = 5 }: { count?: number }) {
    return (
        <SkeletonGroup label="Loading products">
            <SectionTitleSkeleton />
            <HorizontalScroller roomy>
                {Array.from({ length: count }, (_, i) => (
                    <ProductCardSkeleton key={i} className="w-[44%] max-w-56 min-w-40 shrink-0 md:w-56" />
                ))}
            </HorizontalScroller>
        </SkeletonGroup>
    );
}

type ProductGridSkeletonProps = {
    count?: number;
    /** Show the section title placeholder. Turn off on listing pages. */
    showTitle?: boolean;
};

export function ProductGridSkeleton({ count = 6, showTitle = true }: ProductGridSkeletonProps) {
    return (
        <SkeletonGroup label="Loading products">
            {showTitle && <SectionTitleSkeleton />}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4 lg:grid-cols-5 xl:grid-cols-6">
                {Array.from({ length: count }, (_, i) => (
                    <ProductCardSkeleton key={i} />
                ))}
            </div>
        </SkeletonGroup>
    );
}