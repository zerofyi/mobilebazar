import { Head, usePage } from '@inertiajs/react';
import { SearchX } from 'lucide-react';

import { useNavigationLoading } from '@/hooks/use-navigation-loading';
import FocusLayout from '@/layouts/focus-layout';
import type { Paginated, Product } from '@/types/storefront';

import { ActiveFilters } from '@/components/storefront/active-filters';
import { Breadcrumbs, type Crumb } from '@/components/storefront/breadcrumbs';
import { CartIconButton } from '@/components/storefront/cart-icon-button';
import { EmptyState } from '@/components/storefront/empty-state';
import { PageHeading } from '@/components/storefront/page-heading';
import { Pagination } from '@/components/storefront/pagination';
import { ProductGrid } from '@/components/storefront/product-grid';
import { ProductGridSkeleton } from '@/components/storefront/product-skeletons';
import { ResultsCount } from '@/components/storefront/results-count';
import { ResultsFade } from '@/components/storefront/results-fade';
import { SearchFilterBar } from '@/components/storefront/search-filter-bar';
import { SortSelect } from '@/components/storefront/sort-select';

type ProductsPageProps = {
    /** "Mobiles", "Deals", "Results for iphone"... */
    title?: string;
    description?: string;
    products?: Paginated<Product>;
    breadcrumbs?: Crumb[];
    cartCount?: number;
};

const EMPTY_PAGE: Paginated<Product> = {
    data: [],
    current_page: 1,
    last_page: 1,
    per_page: 24,
    total: 0,
    from: null,
    to: null,
    prev_page_url: null,
    next_page_url: null,
    links: [],
};

/** One listing page for products, categories, brands, deals and search. Filtering is server-side. */
export default function ProductsPage({
    title,
    description,
    products,
    breadcrumbs,
    cartCount = 0,
}: ProductsPageProps) {
    const { url } = usePage();
    // true while a filter / sort / page change is loading
    const loading = useNavigationLoading();

    const listing = products ?? EMPTY_PAGE;
    const pageTitle = title ?? 'All products';

    const crumbs = breadcrumbs ?? [{ label: 'Home', href: '/' }, { label: pageTitle }];

    return (
        <FocusLayout
            title={pageTitle}
            backHref="/"
            cartCount={cartCount}
            actions={<CartIconButton count={cartCount} />}
        >
            <Head title={`${pageTitle} - Mobile Bazar`} />

            <div className="flex flex-col gap-4 md:gap-5">
                <Breadcrumbs items={crumbs} />

                {/* Desktop heading (phones show the title in the top bar) */}
                <PageHeading
                    title={pageTitle}
                    description={description ?? `${listing.total} products`}
                    desktopOnly
                />

                {/* Phones: search + filter. Desktop has them in the navbar. */}
                <SearchFilterBar className="lg:hidden" />

                <div className="flex items-center justify-between gap-3">
                    <ResultsCount from={listing.from} to={listing.to} total={listing.total} />
                    <SortSelect />
                </div>

                <ActiveFilters />

                {loading ? (
                    <ProductGridSkeleton count={8} showTitle={false} />
                ) : listing.data.length > 0 ? (
                    <ResultsFade id={url}>
                        <ProductGrid products={listing.data} />
                        <Pagination paginator={listing} className="mt-4" />
                    </ResultsFade>
                ) : (
                    <EmptyState
                        icon={SearchX}
                        title="No products found"
                        description="Try removing a filter or searching with a different word."
                        action={{ label: 'Browse all products', href: '/products' }}
                    />
                )}
            </div>
        </FocusLayout>
    );
}
