import { Link } from '@inertiajs/react';
import { BadgeCheck, Quote } from 'lucide-react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { ShopperReview } from '@/types/reviews';

import { AppImage } from './app-image';
import { StarRating } from './star-rating';

const initials = (name: string) =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join('');

type TestimonialCardProps = {
    review: ShopperReview;
    className?: string;
};

export function TestimonialCard({ review, className }: TestimonialCardProps) {
    return (
        <Card className={cn('h-full gap-4 rounded-2xl p-4 shadow-none md:p-5', className)}>
            <div className="flex items-start justify-between gap-3">
                <StarRating value={review.rating} />
                <Quote aria-hidden className="text-primary/20 size-7 shrink-0" />
            </div>

            <div className="flex-1">
                {review.title && <h3 className="text-sm font-semibold">{review.title}</h3>}
                <p className="text-muted-foreground mt-1 line-clamp-5 text-sm leading-relaxed">{review.body}</p>
            </div>

            <div className="flex items-center gap-3 border-t pt-4">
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
            </div>

            {review.product && (
                <Link
                    href={review.product.href}
                    className="bg-muted/60 hover:bg-muted flex items-center gap-2.5 rounded-xl p-2 transition-colors"
                >
                    <span className="bg-background size-9 shrink-0 overflow-hidden rounded-lg">
                        <AppImage src={review.product.image} alt="" className="size-full object-cover" />
                    </span>
                    <span className="min-w-0 text-xs">
                        <span className="text-muted-foreground block">Bought</span>
                        <span className="line-clamp-1 font-medium">{review.product.name}</span>
                    </span>
                </Link>
            )}
        </Card>
    );
}