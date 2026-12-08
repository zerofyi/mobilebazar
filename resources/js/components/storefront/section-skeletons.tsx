import { Skeleton } from '@/components/ui/skeleton';

import { HorizontalScroller } from './horizontal-scroller';
import { SkeletonGroup } from './skeleton-group';

function SectionTitleSkeleton() {
    return (
        <div className="mb-3 flex items-center justify-between">
            <Skeleton className="h-6 w-36 animate-none" />
            <Skeleton className="h-5 w-16 animate-none" />
        </div>
    );
}

export function CategoryRailSkeleton({ count = 6 }: { count?: number }) {
    return (
        <SkeletonGroup label="Loading categories">
            <SectionTitleSkeleton />
            <HorizontalScroller className="gap-4 md:gap-6">
                {Array.from({ length: count }, (_, i) => (
                    <div key={i} className="flex w-[72px] shrink-0 flex-col items-center gap-2 md:w-24">
                        <Skeleton className="size-[72px] animate-none rounded-full md:size-24" />
                        <Skeleton className="h-3 w-12 animate-none" />
                    </div>
                ))}
            </HorizontalScroller>
        </SkeletonGroup>
    );
}

export function StoreRailSkeleton({ count = 3 }: { count?: number }) {
    return (
        <SkeletonGroup label="Loading stores">
            <SectionTitleSkeleton />
            <HorizontalScroller>
                {Array.from({ length: count }, (_, i) => (
                    <div
                        key={i}
                        className="bg-card w-[72%] max-w-72 min-w-60 shrink-0 overflow-hidden rounded-2xl border md:w-72"
                    >
                        <Skeleton className="aspect-[16/10] w-full animate-none rounded-none" />
                        <div className="space-y-2 p-3">
                            <Skeleton className="h-4 w-3/4 animate-none" />
                            <Skeleton className="h-3 w-full animate-none" />
                            <Skeleton className="h-3 w-1/3 animate-none" />
                        </div>
                    </div>
                ))}
            </HorizontalScroller>
        </SkeletonGroup>
    );
}

export function BrandRailSkeleton({ count = 6 }: { count?: number }) {
    return (
        <SkeletonGroup label="Loading brands">
            <SectionTitleSkeleton />
            <HorizontalScroller className="gap-3 md:gap-4">
                {Array.from({ length: count }, (_, i) => (
                    <div
                        key={i}
                        className="bg-card flex w-28 shrink-0 flex-col items-center gap-3 rounded-2xl border p-4 md:w-36 md:p-5"
                    >
                        <Skeleton className="size-14 animate-none rounded-full md:size-16" />
                        <Skeleton className="h-3 w-14 animate-none" />
                    </div>
                ))}
            </HorizontalScroller>
        </SkeletonGroup>
    );
}

export function TestimonialRailSkeleton({ count = 3 }: { count?: number }) {
    return (
        <SkeletonGroup label="Loading reviews">
            <SectionTitleSkeleton />
            <HorizontalScroller>
                {Array.from({ length: count }, (_, i) => (
                    <div
                        key={i}
                        className="bg-card w-[82%] max-w-80 min-w-64 shrink-0 space-y-4 rounded-2xl border p-4 md:w-80 md:p-5"
                    >
                        <Skeleton className="h-4 w-24 animate-none" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-2/3 animate-none" />
                            <Skeleton className="h-3.5 w-full animate-none" />
                            <Skeleton className="h-3.5 w-full animate-none" />
                            <Skeleton className="h-3.5 w-4/5 animate-none" />
                        </div>
                        <div className="flex items-center gap-3 border-t pt-4">
                            <Skeleton className="size-9 animate-none rounded-full" />
                            <Skeleton className="h-4 w-28 animate-none" />
                        </div>
                    </div>
                ))}
            </HorizontalScroller>
        </SkeletonGroup>
    );
}