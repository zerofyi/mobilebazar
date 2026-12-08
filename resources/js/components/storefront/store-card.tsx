import { Link } from '@inertiajs/react';
import { MapPin, Navigation, Phone, Star } from 'lucide-react';
import { useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatDistance } from '@/lib/distance';
import { captureSharedElement } from '@/lib/shared-element';
import { storeStatus } from '@/lib/store-hours';
import { directionsUrl, storeHref } from '@/lib/stores';
import { cn } from '@/lib/utils';
import type { StoreDetail } from '@/types/stores';

import { AppImage } from './app-image';
import { LiftCard, LiftZoom } from './lift-card';

type StoreCardProps = {
    store: StoreDetail;
    /** Shown as a small pill when the visitor's location is known. */
    distanceKm?: number | null;
    className?: string;
};

/**
 * Phones: photo on the left, details on the right (more stores per screen).
 * Tablet and up: photo on top. The whole card opens the store page;
 * Call and Directions sit above that link so they still work on their own.
 */
export function StoreCard({ store, distanceKm = null, className }: StoreCardProps) {
    const status = storeStatus(store);
    const imageRef = useRef<HTMLDivElement>(null);

    return (
        <LiftCard className={cn('relative rounded-2xl', className)}>
            <Card className="relative h-full gap-0 overflow-hidden rounded-2xl p-0 shadow-none">
                <div className="flex gap-3 p-3 md:flex-col md:gap-0 md:p-0">
                    <div
                        ref={imageRef}
                        className="bg-muted size-24 shrink-0 overflow-hidden rounded-xl sm:size-28 md:aspect-video md:size-auto md:rounded-none"
                    >
                        <LiftZoom className="size-full">
                            <AppImage src={store.image} alt="" loading="lazy" className="size-full object-cover" />
                        </LiftZoom>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-1.5 md:p-4">
                        <div className="flex items-start justify-between gap-2">
                            <h3 className="text-[15px] leading-snug font-semibold md:text-base">
                                <Link
                                    href={storeHref(store)}
                                    onClick={() => captureSharedElement(`store-${store.id}`, store.image, imageRef.current)}
                                    className="after:absolute after:inset-0"
                                >
                                    {store.name}
                                </Link>
                            </h3>
                            {distanceKm != null && (
                                <span className="bg-primary/10 text-primary shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold">
                                    {formatDistance(distanceKm)}
                                </span>
                            )}
                        </div>

                        {store.rating != null && (
                            <p className="flex items-center gap-1 text-xs font-medium">
                                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                                {store.rating.toFixed(1)}
                                {store.reviews != null && (
                                    <span className="text-muted-foreground font-normal">({store.reviews})</span>
                                )}
                            </p>
                        )}

                        <p className="text-muted-foreground flex items-start gap-1.5 text-sm leading-snug">
                            <MapPin className="mt-0.5 size-4 shrink-0" />
                            <span className="line-clamp-2">
                                {store.address}, {store.city}
                            </span>
                        </p>

                        {status.text && (
                        <p
                            className={cn(
                                'flex items-center gap-1.5 text-xs font-medium',
                                status.open ? 'text-green-600' : 'text-muted-foreground',
                            )}
                        >
                            <span
                                className={cn('size-1.5 rounded-full', status.open ? 'bg-green-600' : 'bg-muted-foreground/50')}
                            />
                            {status.text}
                        </p>
                        )}

                        {store.services && store.services.length > 0 && (
                            <ul className="hidden flex-wrap gap-1.5 md:flex">
                                {store.services.slice(0, 3).map((service) => (
                                    <li key={service} className="bg-muted rounded-full px-2.5 py-1 text-[11px] font-medium">
                                        {service}
                                    </li>
                                ))}
                                {store.services.length > 3 && (
                                    <li className="text-muted-foreground px-1 py-1 text-[11px]">
                                        +{store.services.length - 3} more
                                    </li>
                                )}
                            </ul>
                        )}

                        <div className="relative z-10 mt-1 grid grid-cols-2 gap-2 md:mt-auto md:pt-2">
                            <Button asChild variant="outline" className="h-9 rounded-full">
                                <a href={`tel:${store.phone}`}>
                                    <Phone className="size-4" />
                                    Call
                                </a>
                            </Button>
                            <Button asChild className="h-9 rounded-full">
                                <a href={directionsUrl(store)} target="_blank" rel="noreferrer">
                                    <Navigation className="size-4" />
                                    Directions
                                </a>
                            </Button>
                        </div>
                    </div>
                </div>
            </Card>
        </LiftCard>
    );
}