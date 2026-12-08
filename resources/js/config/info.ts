import { BadgeCheck, Headset, Smartphone, Tag, type LucideIcon } from 'lucide-react';

export const INFO_ENDPOINTS = {
    trackOrder: '/track-order', // POST { number, phone }
    resendVerification: '/email/verification-notification', // POST
};

/** Replace the text below with your own story and promises. */
export const ABOUT: {
    story: string[];
    values: { icon: LucideIcon; title: string; text: string }[];
} = {
    story: [
        'Mobile Bazar sells new and certified used mobiles, watches and accessories, in our stores and online.',
        'We believe buying a phone should be simple and honest. That is why every listing shows the real condition, the battery health of used phones, and exactly what you save.',
        'And when you need help after buying, you can walk into one of our stores or call us and talk to a real person.',
    ],
    values: [
        {
            icon: BadgeCheck,
            title: 'Genuine products',
            text: 'New phones are sealed and come with the official brand warranty.',
        },
        {
            icon: Smartphone,
            title: 'Honest used phones',
            text: 'Every used phone is tested. Battery health and IMEI are shown before you buy.',
        },
        {
            icon: Headset,
            title: 'Support after you buy',
            text: 'Warranty help, replacements and advice from real people at our stores.',
        },
        {
            icon: Tag,
            title: 'Clear pricing',
            text: 'We show the MRP and your savings. Delivery charges are shown before you pay.',
        },
    ],
};

/** Confirm this matches your payment gateway and bank before going live. */
export const PAYMENT_FAILED = {
    refundNote: 'If any money was deducted, it is usually returned to your account within 5-7 working days.',
};