import { Link } from '@inertiajs/react';
import { MapPin, Star } from 'lucide-react';
import { useRef } from 'react';

import { Card, CardContent } from '@/components/ui/card';
import { formatDistance } from '@/lib/distance';
import { captureSharedElement } from '@/lib/shared-element';
import { storeStatus } from '@/lib/store-hours';
import { storeHref } from '@/lib/stores';
import { cn } from '@/lib/utils';
import type { StoreDetail } from '@/types/stores';

import { AppImage } from './app-image';
import { LiftCard, LiftZoom } from './lift-card';

type StoreMiniCardProps = {
    store: StoreDetail;
    /** Shown on the photo when the visitor's location is known. */
    distanceKm?: number | null;
    className?: string;
};

/** Compact store card for swipeable rows. The whole card opens the store page. */
export function StoreMiniCard({ store, distanceKm = null, className }: StoreMiniCardProps) {
    const status = storeStatus(store);
    const imageRef = useRef<HTMLDivElement>(null);

    return (
        <LiftCard className={cn('relative rounded-2xl', className)}>
            <Card className="bg-card relative h-full gap-0 overflow-hidden rounded-2xl border p-0 shadow-none">
                <div ref={imageRef} className="bg-muted relative aspect-[16/10] overflow-hidden">
                    <LiftZoom className="size-full">
                        <AppImage src={store.image} alt="" loading="lazy" className="size-full object-cover" />
                    </LiftZoom>

                    <span
                        className={cn(
                            'absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] leading-none font-semibold shadow-sm',
                            status.open ? 'bg-green-600 text-white' : 'bg-neutral-800 text-white',
                        )}
                    >
                        <span className={cn('size-1.5 rounded-full', status.open ? 'bg-white' : 'bg-neutral-400')} />
                        {status.open ? 'Open now' : 'Closed'}
                    </span>

                    {store.rating != null && (
                        <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[10px] leading-none font-semibold text-white backdrop-blur">
                            <Star className="size-3 fill-amber-400 text-amber-400" />
                            {store.rating.toFixed(1)}
                        </span>
                    )}
                </div>

                <CardContent className="flex flex-col gap-1.5 p-3">
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-1 text-sm font-semibold">
                            <Link
                                href={storeHref(store)}
                                onClick={() => captureSharedElement(`store-${store.id}`, store.image, imageRef.current)}
                                className="after:absolute after:inset-0"
                            >
                                {store.name}
                            </Link>
                        </h3>
                        {distanceKm != null && (
                            <span className="bg-primary/10 text-primary shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold">
                                {formatDistance(distanceKm)}
                            </span>
                        )}
                    </div>

                    <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                        <MapPin className="size-3.5 shrink-0" />
                        <span className="line-clamp-1">
                            {store.address}, {store.city}
                        </span>
                    </p>

                    {status.text && (
                        <p className={cn('text-xs font-medium', status.open ? 'text-green-600' : 'text-muted-foreground')}>
                            {status.text}
                        </p>
                    )}
                </CardContent>
            </Card>
        </LiftCard>
    );
}