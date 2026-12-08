import { router, usePage } from '@inertiajs/react';
import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FILTER_KEYS, parseFilters, splitUrl } from '@/lib/filters';
import { formatPrice } from '@/lib/format';

import { HorizontalScroller } from './horizontal-scroller';

/** Removable chips for every active filter. Renders nothing when there are none. */
export function ActiveFilters() {
    const { url } = usePage();
    const { path, search } = splitUrl(url);
    const filters = parseFilters(search);

    const go = (mutate: (p: URLSearchParams) => void) => {
        const params = new URLSearchParams(search);
        mutate(params);
        params.delete('page');
        router.get(path, Object.fromEntries(params.entries()), { preserveScroll: true });
    };

    const chips: { key: string; label: string; remove: () => void }[] = [];

    if (filters.condition !== 'all') {
        chips.push({
            key: 'condition',
            label: filters.condition === 'new' ? 'New' : 'Used',
            remove: () => go((p) => p.delete('condition')),
        });
    }

    filters.brands.forEach((brand) =>
        chips.push({
            key: `brand-${brand}`,
            label: brand,
            remove: () =>
                go((p) => {
                    const rest = filters.brands.filter((b) => b !== brand);
                    if (rest.length) p.set('brands', rest.join(','));
                    else p.delete('brands');
                }),
        }),
    );

    if (search.includes('min_price') || search.includes('max_price')) {
        chips.push({
            key: 'price',
            label: `${formatPrice(filters.price[0])} - ${formatPrice(filters.price[1])}`,
            remove: () =>
                go((p) => {
                    p.delete('min_price');
                    p.delete('max_price');
                }),
        });
    }

    if (filters.battery !== null) {
        chips.push({
            key: 'battery',
            label: `Battery ${filters.battery}%+`,
            remove: () => go((p) => p.delete('battery_min')),
        });
    }

    if (chips.length === 0) return null;

    return (
        <HorizontalScroller className="gap-2 pb-1">
            {chips.map((chip) => (
                <Button
                    key={chip.key}
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={chip.remove}
                    aria-label={`Remove filter ${chip.label}`}
                    className="shrink-0 rounded-full"
                >
                    {chip.label}
                    <X className="size-3.5" />
                </Button>
            ))}
            {chips.length > 1 && (
                <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => go((p) => FILTER_KEYS.forEach((k) => p.delete(k)))}
                    className="text-primary shrink-0 rounded-full"
                >
                    Clear all
                </Button>
            )}
        </HorizontalScroller>
    );
}