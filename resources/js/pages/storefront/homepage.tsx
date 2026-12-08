import { Head } from '@inertiajs/react';

import StorefrontLayout from '@/layouts/storefront-layout';
import type { ShopperReview } from '@/types/reviews';
import type { Brand, Category, HeroSlide, Product } from '@/types/storefront';
import type { StoreDetail } from '@/types/stores';

import { BackToTop } from '@/components/storefront/back-to-top';
import { BrandRail } from '@/components/storefront/brand-rail';
import { CategoryRail } from '@/components/storefront/category-rail';
import { DeferredGrid, DeferredRail } from '@/components/storefront/deferred-rail';
import { EmptyState } from '@/components/storefront/empty-state';
import { HeroSection } from '@/components/storefront/hero-section';
import { PageContainer } from '@/components/storefront/page-container';
import { ProductGrid } from '@/components/storefront/product-grid';
import { ProductRail } from '@/components/storefront/product-rail';
import { StoreRail } from '@/components/storefront/store-rail';
import { TestimonialRail } from '@/components/storefront/testimonial-rail';

type HomepageProps = {
    slides?: HeroSlide[];
    categories?: Category[];
    justForYou?: Product[];
    usedPhones?: Product[];
    stores?: StoreDetail[];
    bestSellers?: Product[];
    brands?: Brand[];
    /** A handful of your best customer reviews. */
    testimonials?: ShopperReview[];
    /** Overall rating of the shop, e.g. { average: 4.7, total: 1280 }. */
    reviewStats?: { average: number; total: number };
    cartCount?: number;
};

export default function Homepage({
    slides = [],
    categories = [],
    justForYou = [],
    usedPhones = [],
    stores = [],
    bestSellers = [],
    brands = [],
    testimonials = [],
    reviewStats = { average: 0, total: 0 },
    cartCount = 0,
}: HomepageProps) {
    const hasProducts = justForYou.length > 0 || usedPhones.length > 0 || bestSellers.length > 0;

    return (
        // hideOnScroll: on phones the header and tab bar hide when scrolling down, show when scrolling up
        <StorefrontLayout cartCount={cartCount} fullWidth hideOnScroll>
            <Head title="Mobile Bazar - Mobiles, Watches & Accessories" />

            {/* Shown immediately: this is the first impression */}
            <HeroSection slides={slides} />

            <PageContainer className="flex flex-col gap-8 py-8 md:gap-14 md:py-12">
                {!hasProducts ? (
                    <EmptyState
                        title="No products yet"
                        description="Products will show up here once they are added."
                        action={{ label: 'Browse all products', href: '/products' }}
                    />
                ) : (
                    <>
                {/* pulled up a little on phones, so it sits closer to "Just for you" */}
                <div className="-mb-2 md:mb-0">
                    <CategoryRail categories={categories} href="/categories" />
                </div>

                <DeferredRail data="justForYou">
                    <ProductRail title="Just for you" href="/products" products={justForYou} />
                </DeferredRail>

                <DeferredRail data="usedPhones">
                    <ProductRail
                        title="Certified used phones"
                        href="/products?category=mobiles&condition=used"
                        products={usedPhones}
                    />
                </DeferredRail>

                <DeferredRail data="stores" kind="store">
                    <StoreRail stores={stores} />
                </DeferredRail>

                <DeferredRail data="brands" kind="brand">
                    <BrandRail brands={brands} href="/brands" />
                </DeferredRail>

                <DeferredGrid data="bestSellers">
                    <ProductGrid title="Best sellers" href="/products?sort=best" products={bestSellers} />
                </DeferredGrid>

                <DeferredRail data="testimonials" kind="testimonial">
                    <TestimonialRail reviews={testimonials} stats={reviewStats} />
                </DeferredRail>
                    </>
                )}

                <BackToTop />
            </PageContainer>
        </StorefrontLayout>
    );
}
