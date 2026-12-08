import { router, usePage } from '@inertiajs/react';
import { SlidersHorizontal } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { FILTER_OPTIONS } from '@/config/storefront';
import { useMediaQuery } from '@/hooks/use-media-query';
import {
    DEFAULT_FILTERS,
    countActiveFilters,
    filtersToParams,
    parseFilters,
    resolveListingPath,
    splitUrl,
    type Condition,
    type Filters,
} from '@/lib/filters';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';

const { priceMin, priceMax, priceStep, batteryOptions } = FILTER_OPTIONS;

function Chip({
    active,
    onClick,
    children,
}: {
    active: boolean;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <Button
            type="button"
            size="sm"
            variant={active ? 'default' : 'outline'}
            aria-pressed={active}
            onClick={onClick}
            className="rounded-full"
        >
            {children}
        </Button>
    );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section>
            <h3 className="mb-3 text-sm font-semibold">{title}</h3>
            {children}
        </section>
    );
}

type FilterSheetProps = {
    className?: string;
    /** Icon-only, smaller button (desktop navbar). */
    compact?: boolean;
};

/**
 * Filter button + sheet (bottom on mobile, right on desktop).
 * The URL is the source of truth, so the active count and the selected
 * options always match the page you are looking at.
 */
export function FilterSheet({ className, compact = false }: FilterSheetProps) {
    const isDesktop = useMediaQuery('(min-width: 1024px)');
    const page = usePage<{ filterBrands?: string[] }>();
    const { url } = page;
    // Brand options come from the server: only brands that actually have
    // products in this catalogue.
    const BRANDS = page.props.filterBrands ?? [];
    const [open, setOpen] = useState(false);

    const applied = useMemo(() => parseFilters(splitUrl(url).search), [url]);
    const [draft, setDraft] = useState<Filters>(applied);

    const activeCount = countActiveFilters(applied);

    const handleOpenChange = (next: boolean) => {
        if (next) setDraft(applied); // start from what is currently applied
        setOpen(next);
    };

    const apply = () => {
        const { path, search } = splitUrl(url);
        const current = new URLSearchParams(search);

        // keep the search text and sort order, replace the filters, reset paging
        const params: Record<string, string | number> = {};
        (['q', 'sort'] as const).forEach((key) => {
            const value = current.get(key);
            if (value) params[key] = value;
        });
        Object.assign(params, filtersToParams(draft));

        setOpen(false);
        router.get(resolveListingPath(path), params);
    };

    const setCondition = (condition: Condition) =>
        setDraft((d) => ({ ...d, condition, battery: condition === 'new' ? null : d.battery }));

    const toggleBrand = (brand: string) =>
        setDraft((d) => ({
            ...d,
            brands: d.brands.includes(brand) ? d.brands.filter((b) => b !== brand) : [...d.brands, brand],
        }));

    return (
        <Sheet open={open} onOpenChange={handleOpenChange}>
            <SheetTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    aria-label="Filters"
                    className={cn(
                        'bg-muted hover:bg-muted/70 relative shrink-0 rounded-full border-transparent shadow-none',
                        compact ? 'size-10 px-0' : 'h-11 px-3.5 md:px-5',
                        className,
                    )}
                >
                    <SlidersHorizontal className="size-4" />
                    {!compact && <span className="hidden md:inline">Filters</span>}
                    {activeCount > 0 && (
                        <span className="bg-primary text-primary-foreground absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full text-[10px] font-semibold">
                            {activeCount}
                        </span>
                    )}
                </Button>
            </SheetTrigger>

            <SheetContent
                side={isDesktop ? 'right' : 'bottom'}
                className={cn(
                    'flex flex-col gap-0 p-0',
                    isDesktop ? 'w-full sm:max-w-md' : 'max-h-[88svh] rounded-t-3xl',
                )}
            >
                {!isDesktop && <div className="bg-muted-foreground/30 mx-auto mt-2.5 h-1 w-10 rounded-full" />}

                <SheetHeader className="border-b p-4 text-left">
                    <SheetTitle>Filters</SheetTitle>
                    <SheetDescription>Narrow down phones and accessories.</SheetDescription>
                </SheetHeader>

                <div className="flex-1 space-y-7 overflow-y-auto px-4 py-5">
                    <Section title="Condition">
                        <div className="flex flex-wrap gap-2">
                            {(['all', 'new', 'used'] as Condition[]).map((c) => (
                                <Chip key={c} active={draft.condition === c} onClick={() => setCondition(c)}>
                                    {c === 'all' ? 'All' : c === 'new' ? 'New' : 'Used'}
                                </Chip>
                            ))}
                        </div>
                    </Section>

                    <Section title="Brand">
                        <div className="flex flex-wrap gap-2">
                            {BRANDS.map((brand) => (
                                <Chip key={brand} active={draft.brands.includes(brand)} onClick={() => toggleBrand(brand)}>
                                    {brand}
                                </Chip>
                            ))}
                        </div>
                    </Section>

                    <Section title="Price range">
                        <Slider
                            min={priceMin}
                            max={priceMax}
                            step={priceStep}
                            value={draft.price}
                            onValueChange={(v) => setDraft((d) => ({ ...d, price: [v[0], v[1]] }))}
                        />
                        <div className="mt-3 flex items-center justify-between text-sm">
                            <span className="bg-muted rounded-lg px-3 py-1.5 font-medium">
                                {formatPrice(draft.price[0])}
                            </span>
                            <span className="text-muted-foreground">to</span>
                            <span className="bg-muted rounded-lg px-3 py-1.5 font-medium">
                                {formatPrice(draft.price[1])}
                                {draft.price[1] === priceMax && '+'}
                            </span>
                        </div>
                    </Section>

                    {draft.condition !== 'new' && (
                        <Section title="Battery health (used phones)">
                            <div className="flex flex-wrap gap-2">
                                <Chip active={draft.battery === null} onClick={() => setDraft((d) => ({ ...d, battery: null }))}>
                                    Any
                                </Chip>
                                {batteryOptions.map((b) => (
                                    <Chip key={b} active={draft.battery === b} onClick={() => setDraft((d) => ({ ...d, battery: b }))}>
                                        {b}%+
                                    </Chip>
                                ))}
                            </div>
                        </Section>
                    )}
                </div>

                <SheetFooter className="flex-row gap-3 border-t p-4">
                    <Button type="button" variant="outline" className="h-11 rounded-full" onClick={() => setDraft(DEFAULT_FILTERS)}>
                        Reset
                    </Button>
                    <Button type="button" className="h-11 flex-1 rounded-full" onClick={apply}>
                        Show results
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}