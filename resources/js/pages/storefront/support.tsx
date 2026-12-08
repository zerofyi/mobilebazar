import { Head } from '@inertiajs/react';

import { FAQS } from '@/config/commerce';

import { ContactOptions } from '@/components/storefront/contact-options';
import { FaqList } from '@/components/storefront/faq-list';
import { FocusPageShell } from '@/components/storefront/focus-page-shell';
import { PageHeading } from '@/components/storefront/page-heading';
import { SectionHeading } from '@/components/storefront/section-heading';

type SupportPageProps = {
    support?: { hours?: string | null } | null;
};

export default function SupportPage({ support = null }: SupportPageProps) {
    return (
        <FocusPageShell title="Help & support" backHref="/">
            <Head title="Help & support - Mobile Bazar" />

            <div className="flex flex-col gap-6 md:gap-8">
                <PageHeading
                    title="Help & support"
                    description={support?.hours ? `We are here ${support.hours}.` : 'Talk to a real person at any of our stores.'}
                    desktopOnly
                />

                <SectionHeading title="Talk to us" ariaLabel="Contact us">
                    <ContactOptions />
                </SectionHeading>

                <SectionHeading title="Frequently asked questions" ariaLabel="Frequently asked questions">
                    <FaqList items={FAQS} />
                </SectionHeading>
            </div>
        </FocusPageShell>
    );
}
