import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Progress } from '@/components/ui/progress';
import { formatCompact } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { RatingSummary as Summary } from '@/types/reviews';

import { StarRating } from './star-rating';

type RatingSummaryProps = {
    summary: Summary;
    className?: string;
};

export function RatingSummary({ summary, className }: RatingSummaryProps) {
    // bars start empty and fill once the page has shown
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const frame = requestAnimationFrame(() => setReady(true));
        return () => cancelAnimationFrame(frame);
    }, []);

    return (
        <div className={cn('flex items-center gap-5', className)}>
            <div className="shrink-0 text-center">
                <p className="text-5xl leading-none font-semibold tracking-tight">{summary.average.toFixed(1)}</p>
                <StarRating value={summary.average} size="sm" className="mt-2 justify-center" />
                <p className="text-muted-foreground mt-1.5 text-xs">{formatCompact(summary.total)} ratings</p>
            </div>

            <ul className="min-w-0 flex-1 space-y-1.5">
                {([5, 4, 3, 2, 1] as const).map((star) => {
                    const count = summary.breakdown[star] ?? 0;
                    const percent = summary.total ? (count / summary.total) * 100 : 0;

                    return (
                        <li key={star} className="flex items-center gap-2.5 text-sm">
                            <span className="flex w-7 shrink-0 items-center gap-0.5 font-medium">
                                {star}
                                <Star className="size-3 fill-amber-400 text-amber-400" />
                            </span>
                            <Progress
                                value={ready ? percent : 0}
                                className="h-2 flex-1 [&>*]:bg-amber-400 [&>*]:duration-500 [&>*]:motion-reduce:transition-none"
                            />
                            <span className="text-muted-foreground w-9 shrink-0 text-right text-xs tabular-nums">
                                {formatCompact(count)}
                            </span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}