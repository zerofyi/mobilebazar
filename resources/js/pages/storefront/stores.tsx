import { Head } from '@inertiajs/react';

import StorefrontLayout from '@/layouts/storefront-layout';
import type { StoreDetail } from '@/types/stores';

import { DeferredSection } from '@/components/storefront/deferred-section';
import { PageHeading } from '@/components/storefront/page-heading';
import { StoreListSkeleton } from '@/components/storefront/page-skeletons';
import { StoresBrowser } from '@/components/storefront/stores-browser';

type StoresPageProps = {
    stores?: StoreDetail[];
    cartCount?: number;
};

export default function StoresPage({ stores = [], cartCount = 0 }: StoresPageProps) {
    return (
        <StorefrontLayout cartCount={cartCount} showSearch={false}>
            <Head title="Our stores - Mobile Bazar" />

            <div className="flex flex-col gap-5 pt-1">
                <PageHeading title="Our stores" />

                <DeferredSection data="stores" fallback={<StoreListSkeleton />}>
                    <StoresBrowser stores={stores} />
                </DeferredSection>
            </div>
        </StorefrontLayout>
    );
}
