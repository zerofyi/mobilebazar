import { Loader2, LocateFixed, Search, StoreIcon } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useUserLocation } from '@/hooks/use-user-location';
import { distanceKm } from '@/lib/distance';
import { storeStatus } from '@/lib/store-hours';
import type { StoreDetail } from '@/types/stores';

import { AnimatedItem, AnimatedList } from './animated-list';
import { EmptyState } from './empty-state';
import { HorizontalScroller } from './horizontal-scroller';
import { StoreCard } from './store-card';

type StoresBrowserProps = { stores: StoreDetail[] };

/** Search, city chips and the list. Lives inside the skeleton wrapper. */
export function StoresBrowser({ stores }: StoresBrowserProps) {
    const [query, setQuery] = useState('');
    const [city, setCity] = useState<string>('All');
    const [openOnly, setOpenOnly] = useState(false);
    const { status, coords, request, clear } = useUserLocation();

    const cities = useMemo(() => ['All', ...Array.from(new Set(stores.map((s) => s.city)))], [stores]);
    const openCount = useMemo(() => stores.filter((s) => storeStatus(s).open).length, [stores]);

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();

        return stores
            .filter((s) => {
                if (city !== 'All' && s.city !== city) return false;
                if (openOnly && !storeStatus(s).open) return false;
                if (!q) return true;
                return [s.name, s.city, s.address, s.pincode ?? ''].some((v) => v.toLowerCase().includes(q));
            })
            .map((store) => ({
                store,
                km:
                    coords && store.lat != null && store.lng != null
                        ? distanceKm(coords, { lat: store.lat, lng: store.lng })
                        : null,
            }))
            .sort((a, b) =>
                coords
                    ? (a.km ?? Infinity) - (b.km ?? Infinity)
                    : Number(storeStatus(b.store).open) - Number(storeStatus(a.store).open),
            );
    }, [stores, query, city, openOnly, coords]);

    return (
        <div className="flex flex-col gap-5">
            <p className="text-muted-foreground -mt-3 text-sm">
                {stores.length} stores · {openCount} open now
            </p>

            <div className="flex max-w-2xl items-center gap-2">
                <div className="relative flex-1">
                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
                    <Input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by city, area or pincode"
                        aria-label="Search stores"
                        className="bg-muted h-11 rounded-full border-transparent pl-10 text-base shadow-none md:text-sm"
                    />
                </div>

                <Button
                    type="button"
                    variant={coords ? 'default' : 'outline'}
                    aria-pressed={!!coords}
                    disabled={status === 'loading'}
                    onClick={coords ? clear : request}
                    className="h-11 shrink-0 rounded-full px-3.5 shadow-none sm:px-5"
                >
                    {status === 'loading' ? <Loader2 className="size-4 animate-spin" /> : <LocateFixed className="size-4" />}
                    <span className="hidden sm:inline">{coords ? 'Nearest first' : 'Near me'}</span>
                </Button>
            </div>

            {(status === 'denied' || status === 'unsupported') && (
                <p role="status" className="text-muted-foreground -mt-2 text-xs">
                    {status === 'denied'
                        ? 'We could not get your location. Allow location access in your browser to see distances.'
                        : 'Your browser does not support location.'}
                </p>
            )}

            <HorizontalScroller className="gap-2 pb-1">
                {cities.map((c) => (
                    <Button
                        key={c}
                        type="button"
                        size="sm"
                        variant={city === c ? 'default' : 'outline'}
                        aria-pressed={city === c}
                        onClick={() => setCity(c)}
                        className="shrink-0 rounded-full"
                    >
                        {c}
                    </Button>
                ))}
                <Button
                    type="button"
                    size="sm"
                    variant={openOnly ? 'default' : 'outline'}
                    aria-pressed={openOnly}
                    onClick={() => setOpenOnly((v) => !v)}
                    className="shrink-0 rounded-full"
                >
                    Open now
                </Button>
            </HorizontalScroller>

            {rows.length > 0 ? (
                // stores fade in and out as you filter, and the rest slide into place
                <AnimatedList className="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
                    {rows.map(({ store, km }) => (
                        <AnimatedItem key={store.id}>
                            <StoreCard store={store} distanceKm={km} className="h-full" />
                        </AnimatedItem>
                    ))}
                </AnimatedList>
            ) : (
                <EmptyState
                    icon={StoreIcon}
                    title="No stores found"
                    description="Try another city or clear the filters."
                />
            )}
        </div>
    );
}
