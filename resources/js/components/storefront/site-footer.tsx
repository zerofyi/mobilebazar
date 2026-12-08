import { Link, usePage } from '@inertiajs/react';
import { Clock, Mail, Phone } from 'lucide-react';
import type { ReactNode } from 'react';

import { SUPPORT } from '@/config/commerce';
import { POLICIES } from '@/config/policies';
import { SHOP_LINKS, STORE_NAME } from '@/config/storefront';

import { Logo } from '@/components/storefront/logo';
import { PageContainer } from './page-container';
import { SocialLinks } from './social-links';

const HELP_LINKS = [
    { label: 'My orders', href: '/orders' },
    { label: 'Track an order', href: '/track-order' },
    { label: 'Wishlist', href: '/wishlist' },
    { label: 'Our stores', href: '/stores' },
    { label: 'Help & support', href: '/support' },
    { label: 'About us', href: '/about' },
];

const YEAR = new Date().getFullYear();

function Column({ title, links }: { title: string; links: { label: string; href: string }[] }) {
    return (
        <div>
            <h3 className="text-sm font-semibold">{title}</h3>
            <ul className="text-muted-foreground mt-4 space-y-2.5 text-sm">
                {links.map((link) => (
                    <li key={link.href}>
                        <Link href={link.href} className="hover:text-foreground transition-colors">
                            {link.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function ContactRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
    return (
        <li className="flex items-center gap-2.5">
            {icon}
            {children}
        </li>
    );
}

type SupportContact = {
    phone?: string | null;
    phoneDisplay?: string | null;
    email?: string | null;
    hours?: string | null;
};

/** Phones: social links and one quiet line. Desktop: a full footer. */
export function SiteFooter() {
    // Real contact details arrive as the shared `support` prop; rows
    // without a real value are hidden rather than showing placeholders.
    const { support } = usePage<{ support?: SupportContact }>().props;
    const contact: SupportContact = support ?? SUPPORT;

    return (
        <footer className="mt-6 border-t">
            {/* Phones */}
            <PageContainer className="flex flex-col items-center gap-4 py-6 lg:hidden">
                <SocialLinks />
                <p className="text-muted-foreground text-xs">
                    © {YEAR} {STORE_NAME}. All rights reserved.
                </p>
            </PageContainer>

            {/* Desktop */}
            <PageContainer className="hidden grid-cols-[1.4fr_1fr_1fr_1fr] gap-10 py-12 lg:grid">
                <div>
                    <Logo />
                    <p className="text-muted-foreground mt-4 max-w-xs text-sm leading-relaxed">
                        New and certified used mobiles, watches and accessories. Genuine products, with warranty.
                    </p>
                    <ul className="text-muted-foreground mt-5 space-y-2.5 text-sm">
                        {contact.phone && (
                            <ContactRow icon={<Phone className="size-4" />}>
                                <a href={`tel:${contact.phone}`} className="hover:text-foreground">
                                    {contact.phoneDisplay ?? contact.phone}
                                </a>
                            </ContactRow>
                        )}
                        {contact.email && (
                            <ContactRow icon={<Mail className="size-4" />}>
                                <a href={`mailto:${contact.email}`} className="hover:text-foreground">
                                    {contact.email}
                                </a>
                            </ContactRow>
                        )}
                        {contact.hours && <ContactRow icon={<Clock className="size-4" />}>{contact.hours}</ContactRow>}
                    </ul>

                    <SocialLinks className="mt-6" />
                </div>

                <Column title="Shop" links={SHOP_LINKS} />
                <Column title="Help" links={HELP_LINKS} />
                <Column
                    title="Policies"
                    links={POLICIES.map((p) => ({ label: p.title, href: `/policies/${p.slug}` }))}
                />
            </PageContainer>

            <div className="hidden border-t lg:block">
                <PageContainer className="text-muted-foreground py-5 text-xs">
                    © {YEAR} {STORE_NAME}. All rights reserved.
                </PageContainer>
            </div>
        </footer>
    );
}