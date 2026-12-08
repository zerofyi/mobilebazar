import { Star } from 'lucide-react';

import { cn } from '@/lib/utils';

const SIZE = { sm: 'size-3.5', md: 'size-5', lg: 'size-9' } as const;

type StarRatingProps = {
    value: number;
    /** Pass this to make the stars tappable (a rating input). */
    onChange?: (value: number) => void;
    size?: keyof typeof SIZE;
    className?: string;
};

const STARS = [1, 2, 3, 4, 5];

export function StarRating({ value, onChange, size = 'sm', className }: StarRatingProps) {
    if (onChange) {
        return (
            <div role="radiogroup" aria-label="Your rating" className={cn('flex gap-1.5', className)}>
                {STARS.map((n) => (
                    <button
                        key={n}
                        type="button"
                        role="radio"
                        aria-checked={value === n}
                        aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
                        onClick={() => onChange(n)}
                        className="rounded-md p-0.5 transition-transform active:scale-90"
                    >
                        <Star
                            className={cn(SIZE[size], n <= value ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40')}
                        />
                    </button>
                ))}
            </div>
        );
    }

    return (
        <div role="img" aria-label={`${value.toFixed(1)} out of 5 stars`} className={cn('flex gap-0.5', className)}>
            {STARS.map((n) => (
                <Star
                    key={n}
                    className={cn(SIZE[size], n <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')}
                />
            ))}
        </div>
    );
}