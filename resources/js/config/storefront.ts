import {
    Heart,
    Home,
    Info,
    LayoutGrid,
    LifeBuoy,
    Package,
    Phone,
    Settings,
    ShoppingBag,
    Store,
    User,
    type LucideIcon,
} from 'lucide-react';

export const STORE_NAME = 'MOBILE BAZAR';

export const ENDPOINTS = {
    cart: '/cart', // POST add, PATCH /cart/{id}, DELETE /cart/{id}
    wishlist: '/wishlist', // POST {product_id}, DELETE /wishlist/{product_id}
    checkout: '/checkout',
    buyNow: '/checkout/buy-now', // POST {product_id, quantity}
    logout: '/logout',
};

export const CART_RULES = {
    freeDeliveryAbove: 499,
    deliveryFee: 49,
};

/** Page links: desktop navbar and the hamburger menu. */
export const NAV_LINKS: { label: string; href: string; icon: LucideIcon }[] = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Products', href: '/products', icon: ShoppingBag },
    { label: 'Categories', href: '/categories', icon: LayoutGrid },
    { label: 'Stores', href: '/stores', icon: Store },
    { label: 'About', href: '/about', icon: Info },
    // Contact opens the Help & support page, which has the call / WhatsApp / email options.
    { label: 'Contact', href: '/support', icon: Phone },
];

/** Product category links. Used in the footer. */
export const SHOP_LINKS: { label: string; href: string }[] = [
    { label: 'Mobiles', href: '/products?category=mobiles' },
    { label: 'Watches', href: '/products?category=smartwatches' },
    { label: 'Neckbands', href: '/products?category=neckbands' },
    { label: 'Accessories', href: '/products?category=accessories' },
    { label: 'Deals', href: '/products?deal=1' },
];

/** Tabs in the phone bottom navigation. Four works best. */
export const BOTTOM_NAV: { label: string; href: string; icon: LucideIcon }[] = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Categories', href: '/categories', icon: LayoutGrid },
    { label: 'Stores', href: '/stores', icon: Store },
    { label: 'Account', href: '/account', icon: User },
];

/** Account / help links shown in the hamburger menu and the desktop profile menu. */
export const MENU_LINKS: { label: string; href: string; icon: LucideIcon }[] = [
    { label: 'My orders', href: '/orders', icon: Package },
    { label: 'Wishlist', href: '/wishlist', icon: Heart },
    { label: 'Settings', href: '/account/settings', icon: Settings },
    { label: 'Help & support', href: '/support', icon: LifeBuoy },
];

/** Pages that show product listings. The filter sheet keeps you on these. */
export const LISTING_PATHS = ['/products', '/search', '/brands'];

export const SORT_OPTIONS: { value: string; label: string }[] = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'newest', label: 'Newest first' },
    { value: 'price_asc', label: 'Price: Low to high' },
    { value: 'price_desc', label: 'Price: High to low' },
    { value: 'rating', label: 'Top rated' },
];

/** Options shown inside the filter sheet. Brand options are NOT here:
 *  the server sends the brands that actually have products. */
export const FILTER_OPTIONS = {
    listingUrl: '/products',
    priceMin: 0,
    priceMax: 100000,
    priceStep: 500,
    /** Minimum battery health choices (used phones). */
    batteryOptions: [80, 90],
};