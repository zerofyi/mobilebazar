import { BadgeCheck } from 'lucide-react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { formatDate } from '@/lib/date';
import type { Review } from '@/types/reviews';

import { StarRating } from './star-rating';

type ReviewCardProps = { review: Review };

const initials = (name: string) =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join('');

export function ReviewCard({ review }: ReviewCardProps) {
    return (
        <article className="flex flex-col gap-2.5 py-5">
            <header className="flex items-center gap-3">
                <Avatar className="size-9">
                    <AvatarFallback className="bg-muted text-xs font-semibold">{initials(review.author)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{review.author}</p>
                    {review.verified && (
                        <p className="flex items-center gap-1 text-xs text-green-600">
                            <BadgeCheck className="size-3.5" />
                            Verified purchase
                        </p>
                    )}
                </div>
                <time dateTime={review.at} className="text-muted-foreground shrink-0 text-xs">
                    {formatDate(review.at)}
                </time>
            </header>

            <StarRating value={review.rating} />

            {review.title && <h3 className="text-sm font-semibold">{review.title}</h3>}
            <p className="text-muted-foreground text-sm leading-relaxed">{review.body}</p>

            {review.variant && (
                <p className="text-muted-foreground text-xs">
                    Bought: <span className="text-foreground">{review.variant}</span>
                </p>
            )}
        </article>
    );
}