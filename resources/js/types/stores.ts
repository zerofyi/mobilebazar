import type { Store } from '@/types/storefront';

export type StoreHours = {
    /** "Monday" */
    day: string;
    /** 24h "HH:MM". Both null = closed that day. */
    opens: string | null;
    closes: string | null;
};

/** Everything the store list and the store page can show. All extras are optional. */
export type StoreDetail = Store & {
    /** URL part: /stores/{slug}. Falls back to the id. */
    slug?: string | null;
    lat?: number | null;
    lng?: number | null;
    rating?: number | null;
    reviews?: number | null;
    description?: string | null;
    images?: string[];
    email?: string | null;
    /** Digits with country code, e.g. 919000000001 */
    whatsapp?: string | null;
    /** Monday to Sunday. When missing, opensAt / closesAt are used every day. */
    hours?: StoreHours[];
    facilities?: string[];
    brands?: string[];
};