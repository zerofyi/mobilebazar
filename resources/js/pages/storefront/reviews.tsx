import { Head, Link } from '@inertiajs/react';
import { MessageSquarePlus, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import FocusLayout from '@/layouts/focus-layout';
import { summarize } from '@/lib/reviews';
import type { RatingSummary as Summary, Review } from '@/types/reviews';
import type { Paginated, Product } from '@/types/storefront';

import { AppImage } from '@/components/storefront/app-image';
import { CartIconButton } from '@/components/storefront/cart-icon-button';
import { DeferredSection } from '@/components/storefront/deferred-section';
import { EmptyState } from '@/components/storefront/empty-state';
import { HomeBreadcrumbs } from '@/components/storefront/home-breadcrumbs';
import { PageHeading } from '@/components/storefront/page-heading';
import { Pagination } from '@/components/storefront/pagination';
import { RatingSummarySkeleton, ReviewListSkeleton } from '@/components/storefront/page-skeletons';
import { RatingSummary } from '@/components/storefront/rating-summary';
import { ResultsFade } from '@/components/storefront/results-fade';
import { ReviewCard } from '@/components/storefront/review-card';
import { ReviewFilters } from '@/components/storefront/review-filters';
import { ReviewFormSheet } from '@/components/storefront/review-form-sheet';
import { SubmitButton } from '@/components/storefront/submit-button';

type ReviewsPageProps = {
    product: Pick<Product, 'id' | 'name' | 'href' | 'image' | 'brand'>;
    reviews?: Paginated<Review>;
    /** Server-computed rating summary. */
    summary?: Summary;
    canReview?: boolean;
    cartCount?: number;
};

const PAGE_SIZE = 6;

const EMPTY_PAGE: Paginated<Review> = {
    data: [],
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: null,
    to: null,
    prev_page_url: null,
    next_page_url: null,
    links: [],
};

export default function ReviewsPage({
    product,
    reviews: reviewsPage = EMPTY_PAGE,
    summary,
    canReview = false,
    cartCount = 0,
}: ReviewsPageProps) {
    const reviews = reviewsPage.data;
    const [list, setList] = useState<Review[]>(reviews);
    const [filter, setFilter] = useState<number | null>(null);
    const [shown, setShown] = useState(PAGE_SIZE);
    const [sheetOpen, setSheetOpen] = useState(false);

    // Live mode: the list follows the prop when the server sends new reviews.
    useEffect(() => setList(reviews), [reviews]);

    const stats = useMemo(() => summary ?? summarize(list), [list, summary]);

    const counts = useMemo(() => {
        const byStar: Record<number, number> = {};
        for (const review of list) {
            const star = Math.round(review.rating);
            byStar[star] = (byStar[star] ?? 0) + 1;
        }
        return byStar;
    }, [list]);

    const visible = useMemo(
        () => (filter ? list.filter((r) => Math.round(r.rating) === filter) : list),
        [list, filter],
    );

    const writeButton = canReview ? (
        <SubmitButton type="button" className="h-11" onClick={() => setSheetOpen(true)}>
            <MessageSquarePlus className="size-4" />
            Write a review
        </SubmitButton>
    ) : (
        <Button asChild variant="outline" className="h-11 rounded-full">
            <Link href="/login">Log in to write a review</Link>
        </Button>
    );

    return (
        <FocusLayout
            title="Ratings & reviews"
            backHref={product.href}
            cartCount={cartCount}
            actions={<CartIconButton count={cartCount} />}
        >
            <Head title={`Reviews for ${product.name} - Mobile Bazar`} />

            <div className="flex flex-col gap-5">
                <HomeBreadcrumbs
                    items={[{ label: product.name, href: product.href }, { label: 'Reviews' }]}
                />

                <PageHeading title="Ratings & reviews" desktopOnly />

                <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start lg:gap-12">
                    {/* Left: product + summary */}
                    <div className="flex flex-col gap-5 lg:sticky lg:top-24">
                        <Link href={product.href} className="bg-muted/60 hover:bg-muted flex items-center gap-3 rounded-2xl p-3 transition-colors">
                            <span className="bg-background size-14 shrink-0 overflow-hidden rounded-xl">
                                <AppImage src={product.image} alt="" className="size-full object-cover" />
                            </span>
                            <span className="min-w-0">
                                {product.brand && (
                                    <span className="text-muted-foreground block text-[10px] font-medium tracking-wider uppercase">
                                        {product.brand}
                                    </span>
                                )}
                                <span className="line-clamp-2 text-sm leading-snug font-medium">{product.name}</span>
                            </span>
                        </Link>

                        <DeferredSection data="reviews" fallback={<RatingSummarySkeleton />}>
                            {stats.total > 0 && <RatingSummary summary={stats} />}
                        </DeferredSection>

                        {writeButton}
                    </div>

                    {/* Right: list */}
                    <div className="min-w-0">
                        <DeferredSection data="reviews" fallback={<ReviewListSkeleton />}>
                            {list.length > 0 && (
                                <ReviewFilters
                                    total={list.length}
                                    counts={counts}
                                    filter={filter}
                                    onChange={(next) => {
                                        setFilter(next);
                                        setShown(PAGE_SIZE);
                                    }}
                                />
                            )}

                            {visible.length > 0 ? (
                                <>
                                    {/* the list fades in again each time you pick another rating */}
                                    <ResultsFade id={filter ?? 'all'} className="divide-y">
                                        {visible.slice(0, shown).map((review) => (
                                            <ReviewCard key={review.id} review={review} />
                                        ))}
                                    </ResultsFade>

                                    {visible.length > shown && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="mt-2 h-11 w-full rounded-full"
                                            onClick={() => setShown((n) => n + PAGE_SIZE)}
                                        >
                                            Show more reviews
                                        </Button>
                                    )}
                                    <Pagination paginator={reviewsPage} className="mt-4" />
                                </>
                            ) : (
                                <EmptyState
                                    icon={Star}
                                    title={list.length === 0 ? 'No reviews yet' : 'No reviews with this rating'}
                                    description={
                                        list.length === 0
                                            ? 'Be the first to share what you think about this product.'
                                            : 'Try another rating.'
                                    }
                                />
                            )}
                        </DeferredSection>
                    </div>
                </div>
            </div>

            <ReviewFormSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                productId={product.id}
                productName={product.name}
                onSubmitted={(review) => {
                    setList((prev) => [review, ...prev]);
                    setFilter(null);
                }}
            />
        </FocusLayout>
    );
}