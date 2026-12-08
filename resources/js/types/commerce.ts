import type { Store } from '@/types/storefront';

export type AddressType = 'home' | 'work' | 'other';

export type Address = {
    id: number;
    name: string;
    phone: string;
    line1: string;
    line2?: string | null;
    landmark?: string | null;
    city: string;
    state: string;
    pincode: string;
    type: AddressType;
    isDefault?: boolean;
};

export type OrderStatus =
    | 'placed'
    | 'confirmed'
    | 'packed'
    | 'shipped'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled'
    | 'returned';

export type DeliveryMethod = 'delivery' | 'pickup';
export type PaymentMethod = 'upi' | 'card' | 'cod' | 'pay_at_store';
export type PaymentStatus = 'paid' | 'pending' | 'refunded';

export type OrderItem = {
    id: number;
    name: string;
    href: string;
    image?: string | null;
    brand?: string | null;
    quantity: number;
    /** Price of ONE unit. */
    price: number;
    condition?: 'new' | 'used' | null;
    variant?: string | null;
};

/** `at` filled = step is done. The first step without `at` is "up next". */
export type TimelineStep = {
    label: string;
    description?: string | null;
    at?: string | null;
};

export type Order = {
    id: number;
    number: string;
    status: OrderStatus;
    /** ISO date string. */
    placedAt: string;
    expectedBy?: string | null;
    items: OrderItem[];
    /** Sum of MRPs. */
    mrpTotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    deliveryMethod: DeliveryMethod;
    address?: Address | null;
    store?: Store | null;
    timeline: TimelineStep[];
};