import { Star } from 'lucide-react';

import { formatCompact } from '@/lib/format';
import type { ShopperReview } from '@/types/reviews';

import { HorizontalScroller } from './horizontal-scroller';
import { SectionHeader } from './section-header';
import { TestimonialCard } from './testimonial-card';

type TestimonialRailProps = {
    title?: string;
    reviews: ShopperReview[];
    /** Overall numbers for the shop. Leave out to hide the line under the title. */
    stats?: { average: number; total: number };
};

/** Titled, swipeable row of customer reviews. */
export function TestimonialRail({ title = 'Loved by shoppers like you', reviews, stats }: TestimonialRailProps) {
    if (reviews.length === 0) return null;

    return (
        <section aria-label={title}>
            <SectionHeader
                title={title}
                subtitle={
                    stats && (
                        <span className="flex items-center gap-1.5">
                            <Star className="size-3.5 fill-amber-400 text-amber-400" />
                            <span className="text-foreground font-medium">{stats.average.toFixed(1)}</span>
                            average from {formatCompact(stats.total)} reviews
                        </span>
                    )
                }
            />
            <HorizontalScroller>
                {reviews.map((review) => (
                    <TestimonialCard
                        key={review.id}
                        review={review}
                        className="w-[82%] max-w-80 min-w-64 shrink-0 md:w-80"
                    />
                ))}
            </HorizontalScroller>
        </section>
    );
}