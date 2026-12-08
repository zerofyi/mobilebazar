export type Review = {
    id: number;
    author: string;
    /** 1 to 5 */
    rating: number;
    title?: string | null;
    body: string;
    /** ISO date string. */
    at: string;
    /** Bought this product from us. */
    verified?: boolean;
    /** e.g. "Midnight · 128GB" */
    variant?: string | null;
};

export type RatingSummary = {
    average: number;
    total: number;
    breakdown: Record<1 | 2 | 3 | 4 | 5, number>;
};

/** A review shown on the homepage, with the product it is about. */
export type ShopperReview = Review & {
    product?: { name: string; href: string; image?: string | null } | null;
};