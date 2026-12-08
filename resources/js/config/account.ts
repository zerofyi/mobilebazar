import {
    Bell,
    FileText,
    Heart,
    Info,
    LifeBuoy,
    MapPin,
    Package,
    PackageSearch,
    Settings,
    Store,
    UserRound,
    type LucideIcon,
} from 'lucide-react';

export const ACCOUNT_ENDPOINTS = {
    profile: '/account/profile', // PATCH
    password: '/account/password', // PUT
    settings: '/account/settings', // GET page, PATCH { order_updates, offers, price_drops }
    notifications: '/account/notifications', // POST /{id}/read
    notificationsReadAll: '/account/notifications/read-all', // POST
    resetPassword: '/reset-password', // POST
};

/** Shown at the bottom of the Settings page. Change it when you release a new version. */
export const APP_VERSION = '1.0.0';

/** Three tiles at the top of the Account page. */
export const QUICK_LINKS: { label: string; href: string; icon: LucideIcon }[] = [
    { label: 'Orders', href: '/orders', icon: Package },
    { label: 'Wishlist', href: '/wishlist', icon: Heart },
    { label: 'Addresses', href: '/account/addresses', icon: MapPin },
];

export type AccountSection = {
    title: string;
    /** Also shown to logged-out visitors. */
    guestVisible?: boolean;
    items: { label: string; href: string; icon: LucideIcon; description?: string; badge?: number | string | null }[];
};

export const ACCOUNT_SECTIONS: AccountSection[] = [
    {
        title: 'Account',
        items: [
            { label: 'Edit profile', href: '/account/profile', icon: UserRound, description: 'Name, phone, email and password' },
            { label: 'Saved addresses', href: '/account/addresses', icon: MapPin, description: 'Where we deliver your orders' },
            { label: 'Notifications', href: '/account/notifications', icon: Bell, description: 'Order updates and offers' },
        ],
    },
    {
        title: 'More',
        guestVisible: true,
        items: [
            { label: 'Settings', href: '/account/settings', icon: Settings, description: 'Appearance, notifications and more' },
            { label: 'Our stores', href: '/stores', icon: Store, description: 'Find a Mobile Bazar store near you' },
            { label: 'Track an order', href: '/track-order', icon: PackageSearch, description: 'Check where your order is' },
            { label: 'Help & support', href: '/support', icon: LifeBuoy, description: 'Get help with an order' },
            { label: 'About us', href: '/about', icon: Info, description: 'Who we are and why you can trust us' },
            { label: 'Terms & policies', href: '/policies', icon: FileText },
        ],
    },
];