import type { RatingSummary, Review } from '@/types/reviews';

/** Totals + 1-5 breakdown for a list of reviews. */
export const summarize = (reviews: Review[]): RatingSummary => {
    const breakdown: RatingSummary['breakdown'] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach((r) => {
        const star = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
        breakdown[star] += 1;
    });
    const total = reviews.length;
    const sum = reviews.reduce((n, r) => n + r.rating, 0);
    return { average: total ? sum / total : 0, total, breakdown };
};
