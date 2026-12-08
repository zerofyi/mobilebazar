import { Star } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { HorizontalScroller } from './horizontal-scroller';

type ReviewFiltersProps = {
    /** Total review count (the "All" chip). */
    total: number;
    /** Review count per star, keyed by star (5..1). */
    counts: Record<number, number>;
    /** null = all ratings. */
    filter: number | null;
    onChange: (filter: number | null) => void;
};

/** All + 5–1 star filter chips above the review list. */
export function ReviewFilters({ total, counts, filter, onChange }: ReviewFiltersProps) {
    const options: { value: number | null; label: string; count: number }[] = [
        { value: null, label: 'All', count: total },
        ...([5, 4, 3, 2, 1] as const).map((star) => ({
            value: star as number,
            label: String(star),
            count: counts[star] ?? 0,
        })),
    ];

    return (
        <HorizontalScroller className="gap-2 pb-1">
            {options.map(({ value, label, count }) => {
                const active = filter === value;
                return (
                    <Button
                        key={label}
                        type="button"
                        size="sm"
                        variant={active ? 'default' : 'outline'}
                        aria-pressed={active}
                        disabled={value !== null && count === 0}
                        onClick={() => onChange(value)}
                        className="shrink-0 rounded-full"
                    >
                        {label}
                        {value !== null && (
                            <Star
                                className={cn(
                                    'size-3.5',
                                    active ? 'fill-current' : 'fill-amber-400 text-amber-400',
                                )}
                            />
                        )}
                        ({count})
                    </Button>
                );
            })}
        </HorizontalScroller>
    );
}
