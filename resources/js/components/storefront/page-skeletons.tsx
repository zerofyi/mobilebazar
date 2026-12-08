import { Skeleton } from '@/components/ui/skeleton';

import { SkeletonGroup } from './skeleton-group';

function ChipsSkeleton({ count = 4 }: { count?: number }) {
    return (
        <div className="flex gap-2 overflow-hidden">
            {Array.from({ length: count }, (_, i) => (
                <Skeleton key={i} className="h-8 w-20 shrink-0 animate-none rounded-full" />
            ))}
        </div>
    );
}

export function CategoryGridSkeleton({ count = 8 }: { count?: number }) {
    return (
        <SkeletonGroup label="Loading categories">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
                {Array.from({ length: count }, (_, i) => (
                    <Skeleton key={i} className="aspect-[4/3] animate-none rounded-2xl" />
                ))}
            </div>
        </SkeletonGroup>
    );
}

export function StoreListSkeleton({ count = 3 }: { count?: number }) {
    return (
        <SkeletonGroup label="Loading stores" className="flex flex-col gap-5">
            <Skeleton className="h-11 w-full max-w-2xl animate-none rounded-full" />
            <ChipsSkeleton />
            <div className="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
                {Array.from({ length: count }, (_, i) => (
                    <div key={i} className="bg-card overflow-hidden rounded-2xl border">
                        <div className="flex gap-3 p-3 md:flex-col md:gap-0 md:p-0">
                            <Skeleton className="size-24 shrink-0 animate-none rounded-xl sm:size-28 md:aspect-video md:size-auto md:w-full md:rounded-none" />
                            <div className="flex-1 space-y-2.5 md:p-4">
                                <Skeleton className="h-4 w-3/4 animate-none" />
                                <Skeleton className="h-3 w-full animate-none" />
                                <Skeleton className="h-3 w-1/3 animate-none" />
                                <div className="grid grid-cols-2 gap-2 pt-1">
                                    <Skeleton className="h-9 animate-none rounded-full" />
                                    <Skeleton className="h-9 animate-none rounded-full" />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </SkeletonGroup>
    );
}

export function OrderListSkeleton({ count = 4 }: { count?: number }) {
    return (
        <SkeletonGroup label="Loading orders" className="flex flex-col gap-5">
            <ChipsSkeleton />
            <div className="grid gap-3 md:grid-cols-2 md:gap-4">
                {Array.from({ length: count }, (_, i) => (
                    <div key={i} className="bg-card space-y-3 rounded-2xl border p-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-28 animate-none" />
                                <Skeleton className="h-3 w-36 animate-none" />
                            </div>
                            <Skeleton className="h-6 w-20 animate-none rounded-full" />
                        </div>
                        <div className="flex gap-2">
                            <Skeleton className="size-14 animate-none rounded-xl" />
                            <Skeleton className="size-14 animate-none rounded-xl" />
                        </div>
                        <div className="flex items-center justify-between border-t pt-3">
                            <Skeleton className="h-5 w-20 animate-none" />
                            <Skeleton className="h-4 w-24 animate-none" />
                        </div>
                    </div>
                ))}
            </div>
        </SkeletonGroup>
    );
}

export function RatingSummarySkeleton() {
    return (
        <SkeletonGroup label="Loading ratings" className="flex items-center gap-5">
            <div className="flex shrink-0 flex-col items-center gap-2">
                <Skeleton className="h-12 w-16 animate-none" />
                <Skeleton className="h-3.5 w-20 animate-none" />
            </div>
            <div className="flex-1 space-y-2.5">
                {Array.from({ length: 5 }, (_, i) => (
                    <Skeleton key={i} className="h-2 w-full animate-none rounded-full" />
                ))}
            </div>
        </SkeletonGroup>
    );
}

export function ReviewListSkeleton({ count = 4 }: { count?: number }) {
    return (
        <SkeletonGroup label="Loading reviews" className="flex flex-col gap-5">
            <ChipsSkeleton count={5} />
            <div className="divide-y">
                {Array.from({ length: count }, (_, i) => (
                    <div key={i} className="space-y-2.5 py-5">
                        <div className="flex items-center gap-3">
                            <Skeleton className="size-9 animate-none rounded-full" />
                            <Skeleton className="h-4 w-32 animate-none" />
                        </div>
                        <Skeleton className="h-3.5 w-24 animate-none" />
                        <Skeleton className="h-4 w-full animate-none" />
                        <Skeleton className="h-4 w-3/4 animate-none" />
                    </div>
                ))}
            </div>
        </SkeletonGroup>
    );
}

export function NotificationListSkeleton({ count = 5 }: { count?: number }) {
    return (
        <SkeletonGroup label="Loading notifications">
            <div className="bg-card divide-y overflow-hidden rounded-2xl border">
                {Array.from({ length: count }, (_, i) => (
                    <div key={i} className="flex items-start gap-3 p-4">
                        <Skeleton className="size-10 shrink-0 animate-none rounded-full" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-1/2 animate-none" />
                            <Skeleton className="h-3.5 w-full animate-none" />
                        </div>
                    </div>
                ))}
            </div>
        </SkeletonGroup>
    );
}