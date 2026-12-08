import { Banknote, Smartphone, Store, type LucideIcon } from 'lucide-react';

import type { DeliveryMethod, OrderStatus, PaymentMethod } from '@/types/commerce';

export const COMMERCE_ENDPOINTS = {
    orders: '/orders', // GET list, GET /{id}, POST /{id}/cancel, GET /{id}/invoice
    orderSuccess: '/checkout/success',
    addresses: '/account/addresses', // POST, PUT /{id}, DELETE /{id}, PATCH /{id}/default
    login: '/login',
    register: '/register',
    forgotPassword: '/forgot-password',
    resetPassword: '/reset-password', // POST — Fortify password.update
};

export const ORDER_STATUS: Record<OrderStatus, { label: string; className: string }> = {
    placed: { label: 'Placed', className: 'bg-blue-600/10 text-blue-700 dark:text-blue-400' },
    confirmed: { label: 'Confirmed', className: 'bg-blue-600/10 text-blue-700 dark:text-blue-400' },
    packed: { label: 'Packed', className: 'bg-violet-600/10 text-violet-700 dark:text-violet-400' },
    shipped: { label: 'Shipped', className: 'bg-violet-600/10 text-violet-700 dark:text-violet-400' },
    out_for_delivery: { label: 'Out for delivery', className: 'bg-orange-600/10 text-orange-700 dark:text-orange-400' },
    delivered: { label: 'Delivered', className: 'bg-green-600/10 text-green-700 dark:text-green-400' },
    cancelled: { label: 'Cancelled', className: 'bg-red-600/10 text-red-700 dark:text-red-400' },
    returned: { label: 'Returned', className: 'bg-neutral-500/15 text-neutral-700 dark:text-neutral-300' },
};

/** Orders in these statuses can still be cancelled by the customer. */
export const CANCELLABLE: OrderStatus[] = ['placed', 'confirmed'];

export const ACTIVE_STATUSES: OrderStatus[] = ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery'];

export const ORDER_FILTERS: { value: string; label: string; statuses: OrderStatus[] | null }[] = [
    { value: 'all', label: 'All', statuses: null },
    { value: 'active', label: 'Active', statuses: ACTIVE_STATUSES },
    { value: 'delivered', label: 'Delivered', statuses: ['delivered'] },
    { value: 'cancelled', label: 'Cancelled', statuses: ['cancelled', 'returned'] },
];

export const PAYMENT_METHODS: {
    value: PaymentMethod;
    label: string;
    description: string;
    icon: LucideIcon;
    /** Only offered for this delivery method. */
    only?: DeliveryMethod;
}[] = [
    { value: 'upi', label: 'UPI', description: 'Pay by UPI when your order arrives or at the store', icon: Smartphone },
    { value: 'cod', label: 'Cash on delivery', description: 'Pay when the order arrives', icon: Banknote, only: 'delivery' },
    { value: 'pay_at_store', label: 'Pay at store', description: 'Pay when you collect your order', icon: Store, only: 'pickup' },
];

export const paymentLabel = (method: PaymentMethod): string =>
    PAYMENT_METHODS.find((p) => p.value === method)?.label ?? method;

/**
 * Fallback contact block. Real values arrive as the `support` page prop
 * (the first public store's phone/email, resolved server-side); these
 * stay null so nothing fake is ever rendered when no store publishes
 * contact details.
 */
export const SUPPORT: {
    phone: string | null;
    phoneDisplay: string | null;
    whatsapp: string | null;
    email: string | null;
    hours: string | null;
} = {
    phone: null,
    phoneDisplay: null,
    whatsapp: null,
    email: null,
    hours: null,
};

export const FAQS: { question: string; answer: string }[] = [
    {
        question: 'Are your phones genuine?',
        answer: 'Yes. Every new phone is sealed with an official brand warranty. Every used phone goes through a quality check, with battery health and IMEI verified before it is listed.',
    },
    {
        question: 'What does "used" mean? Are used phones tested?',
        answer: 'Used phones are pre-owned devices that we inspect, test and clean. Each listing shows its battery health, condition grade and the last 4 digits of its IMEI.',
    },
    {
        question: 'Do you offer a warranty on used phones?',
        answer: 'Yes. Used phones come with a Mobile Bazar warranty. The exact period is shown on each product page.',
    },
    {
        question: 'How long does delivery take?',
        answer: 'Most orders arrive in 2-4 days. You can also pick up from any of our stores, usually the same day.',
    },
    {
        question: 'Can I return or replace a product?',
        answer: 'You can request a replacement within 7 days of delivery if the product has a fault. Keep the box, bill and accessories with you.',
    },
    {
        question: 'Can I pay cash on delivery?',
        answer: 'Yes, cash on delivery is available on home delivery orders. For store pickup you can pay at the store.',
    },
];