import { FileText, Lock, RotateCcw, ShieldCheck, Truck, type LucideIcon } from 'lucide-react';

export type PolicySection = { heading: string; paragraphs: string[] };

export type Policy = {
    slug: string;
    title: string;
    summary: string;
    icon: LucideIcon;
    /** ISO date */
    updated: string;
    sections: PolicySection[];
};

/**
 * Starter text only. Have these reviewed (and changed to match how your
 * business really works) before going live.
 */
export const POLICIES: Policy[] = [
    {
        slug: 'terms',
        title: 'Terms of use',
        summary: 'The rules for using our website and buying from us',
        icon: FileText,
        updated: '2026-11-01',
        sections: [
            {
                heading: 'Using Mobile Bazar',
                paragraphs: [
                    'By using our website and buying from our stores you agree to these terms. Please read them before placing an order.',
                ],
            },
            {
                heading: 'Orders and pricing',
                paragraphs: [
                    'Prices are in Indian rupees and include applicable taxes. We may cancel an order if a product is out of stock or a price was shown by mistake. In that case we refund the full amount you paid.',
                ],
            },
            {
                heading: 'Product information',
                paragraphs: [
                    'We try to show accurate photos, specifications and condition details. Used phones are pre-owned, so small signs of use can be present. Battery health and condition are listed on each product page.',
                ],
            },
            {
                heading: 'Changes to these terms',
                paragraphs: ['We may update these terms from time to time. The date at the top shows the latest version.'],
            },
        ],
    },
    {
        slug: 'privacy',
        title: 'Privacy policy',
        summary: 'What we collect and how we look after it',
        icon: Lock,
        updated: '2026-11-01',
        sections: [
            {
                heading: 'What we collect',
                paragraphs: [
                    'Your name, phone number, email, delivery addresses and order history. We also keep basic device information to keep your account secure.',
                ],
            },
            {
                heading: 'How we use it',
                paragraphs: [
                    'To process and deliver your orders, give you support and send order updates. We send offers only if you agree to receive them.',
                ],
            },
            {
                heading: 'Sharing',
                paragraphs: [
                    'We share details only with the delivery and payment partners needed to complete your order. We do not sell your personal data.',
                ],
            },
            {
                heading: 'Your choices',
                paragraphs: [
                    'You can edit your details from the Account page, or contact support to have your account deleted.',
                ],
            },
        ],
    },
    {
        slug: 'returns',
        title: 'Returns & replacement',
        summary: '7-day replacement if something is wrong',
        icon: RotateCcw,
        updated: '2026-11-01',
        sections: [
            {
                heading: '7-day replacement',
                paragraphs: [
                    'If a product has a fault when you receive it, you can ask for a replacement within 7 days of delivery.',
                ],
            },
            {
                heading: 'Before you request',
                paragraphs: [
                    'Keep the box, bill and all accessories. The device should not have physical or liquid damage that happened after delivery.',
                ],
            },
            {
                heading: 'How to request',
                paragraphs: [
                    'Open the order from My orders and tap "Need help with this order", or call or WhatsApp us.',
                ],
            },
            {
                heading: 'Refunds',
                paragraphs: [
                    'If a replacement is not possible we refund to your original payment method. Refunds usually take 5-7 working days.',
                ],
            },
        ],
    },
    {
        slug: 'warranty',
        title: 'Warranty',
        summary: 'How warranty works for new and used phones',
        icon: ShieldCheck,
        updated: '2026-11-01',
        sections: [
            {
                heading: 'New phones',
                paragraphs: [
                    'New phones come with the official brand warranty. Service is handled by the brand\'s authorised service centres, so please keep your invoice.',
                ],
            },
            {
                heading: 'Used phones',
                paragraphs: [
                    'Used phones come with a Mobile Bazar warranty. The warranty period is shown on the product page.',
                ],
            },
            {
                heading: 'What is not covered',
                paragraphs: ['Physical damage, liquid damage, unauthorised repairs and software tampering.'],
            },
        ],
    },
    {
        slug: 'shipping',
        title: 'Shipping & delivery',
        summary: 'Delivery time, charges and store pick-up',
        icon: Truck,
        updated: '2026-11-01',
        sections: [
            {
                heading: 'Delivery time',
                paragraphs: ['Most orders arrive in 2-4 days. Remote areas can take a little longer.'],
            },
            {
                heading: 'Delivery charges',
                paragraphs: [
                    'Delivery is free on orders above a minimum order value. Below that, a delivery fee applies and is shown at checkout.',
                ],
            },
            {
                heading: 'Store pick-up',
                paragraphs: [
                    'You can collect your order from any Mobile Bazar store. Pick-up is always free, and we will tell you when your order is ready.',
                ],
            },
            {
                heading: 'Cash on delivery',
                paragraphs: ['Cash on delivery is available on home delivery orders.'],
            },
        ],
    },
];

export const findPolicy = (slug?: string): Policy | undefined => POLICIES.find((p) => p.slug === slug);

/** Link-list items for policies: label, summary, /policies/{slug} link and icon. */
export const policyLinkItems = (
    policies: Policy[] = POLICIES,
): { label: string; description: string; href: string; icon: LucideIcon }[] =>
    policies.map((p) => ({
        label: p.title,
        description: p.summary,
        href: `/policies/${p.slug}`,
        icon: p.icon,
    }));