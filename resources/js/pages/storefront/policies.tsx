import { Head } from '@inertiajs/react';

import { policyLinkItems } from '@/config/policies';

import { FocusPageShell } from '@/components/storefront/focus-page-shell';
import { LinkList } from '@/components/storefront/link-list';
import { PageHeading } from '@/components/storefront/page-heading';

export default function PoliciesPage() {
    return (
        <FocusPageShell title="Terms & policies" backHref="/">
            <Head title="Terms & policies - Mobile Bazar" />

            <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
                <PageHeading title="Terms & policies" description="How we work, in plain words." desktopOnly />

                <LinkList items={policyLinkItems()} />
            </div>
        </FocusPageShell>
    );
}
