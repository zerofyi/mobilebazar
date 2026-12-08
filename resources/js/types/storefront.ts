import type { LucideIcon } from 'lucide-react';

export type Brand = {
    name: string;
    href: string;
    /** Logo image URL. Without one, the brand's initials are shown. */
    logo?: string | null;
};

export type ProductCondition = 'new' | 'used';
export type ProductBadge = 'best-seller' | 'trending' | 'popular';

export type Product = {
    id: number;
    name: string;
    href: string;
    price: number;
    mrp?: number | null;
    brand?: string | null;
    rating?: number | null;
    reviews?: number | null;
    image?: string | null;
    /** New / Used label (top-right of the image). */
    condition?: ProductCondition | null;
    /** Best seller / Trending / Popular label (top-left of the image). */
    badge?: ProductBadge | null;
    /** Battery health in percent, e.g. 92 (bottom-left of the image). */
    batteryHealth?: number | null;
    /** Category slug, e.g. 'mobiles'. */
    category?: string | null;
    /** Full IMEI. Only the last 4 digits are ever shown (bottom-right). */
    imei?: string | null;
};

export type SpecGroup = {
    title: string;
    items: { label: string; value: string }[];
};

export type ProductDetail = Product & {
    /** Breadcrumb helpers from the server (the card only carries the slug). */
    categoryName?: string | null;
    categoryHref?: string | null;
    images: string[];
    description?: string | null;
    highlights?: string[];
    specs?: SpecGroup[];
    colors?: string[];
    storage?: string[];
    /** Used phones: e.g. "Excellent", "Good" */
    grade?: string | null;
    warrantyText?: string | null;
    deliveryText?: string | null;
    inBox?: string[];
    stock?: number | null;
};

export type CartLine = {
    id: number;
    product: Product;
    quantity: number;
    /** Used phones are single units, so this is usually 1 for them. */
    maxQuantity?: number;
    color?: string | null;
    storage?: string | null;
};

export type Category = {
    id: number | string;
    name: string;
    href: string;
    image?: string | null;
    productCount?: number;
    /** Fallback when there is no image. */
    icon?: LucideIcon;
};

export type HeroSlide = {
    id: number | string;
    title: string;
    subtitle?: string;
    eyebrow?: string;
    cta: string;
    href: string;
    image?: string | null;
};

export type Store = {
    id: number;
    name: string;
    address: string;
    city: string;
    pincode?: string;
    phone: string;
    image?: string | null;
    /** 24h "HH:MM". Null when the store publishes no hours. */
    opensAt: string | null;
    closesAt: string | null;
    services?: string[];
    /** Optional. Built from name + address when missing. */
    mapsUrl?: string | null;
};

export type Shopper = {
    name: string;
    email?: string | null;
    phone?: string | null;
    avatar?: string | null;
};

/** Shape of Laravel's ->paginate()->withQueryString() JSON. */
export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    prev_page_url: string | null;
    next_page_url: string | null;
    links?: { url: string | null; label: string; active: boolean }[];
};