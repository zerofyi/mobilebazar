import { Head } from '@inertiajs/react';
import { Tags } from 'lucide-react';

import StorefrontLayout from '@/layouts/storefront-layout';
import type { Brand } from '@/types/storefront';

import { BrandCard } from '@/components/storefront/brand-card';
import { EmptyState } from '@/components/storefront/empty-state';
import { PageHeading } from '@/components/storefront/page-heading';
import { StaggerItem } from '@/components/storefront/stagger';
import { TileGrid } from '@/components/storefront/tile-grid';

type BrandsPageProps = {
    brands?: Brand[];
    cartCount?: number;
};

export default function BrandsPage({ brands = [], cartCount = 0 }: BrandsPageProps) {
    return (
        <StorefrontLayout cartCount={cartCount}>
            <Head title="Shop by brand - Mobile Bazar" />

            <div className="flex flex-col gap-5">
                <PageHeading title="Shop by brand" description={`${brands.length} brands`} desktopOnly />

                {brands.length > 0 ? (
                    /* tiles rise in one after another, very lightly */
                    <TileGrid
                        cols="grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8"
                        stagger={{ gap: 0.03, delay: 0.05 }}
                    >
                        {brands.map((brand) => (
                            <StaggerItem key={brand.name} className="h-full">
                                <BrandCard brand={brand} className="h-full p-3 md:p-4" />
                            </StaggerItem>
                        ))}
                    </TileGrid>
                ) : (
                    <EmptyState
                        icon={Tags}
                        title="No brands yet"
                        description="Brands will show up here once products are added."
                        action={{ label: 'Browse all products', href: '/products' }}
                    />
                )}
            </div>
        </StorefrontLayout>
    );
}
