import { Head, router } from '@inertiajs/react';
import { Package } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ORDER_FILTERS } from '@/config/commerce';
import FocusLayout from '@/layouts/focus-layout';
import type { Order } from '@/types/commerce';
import type { Paginated } from '@/types/storefront';

import { AnimatedItem, AnimatedList } from '@/components/storefront/animated-list';
import { EmptyState } from '@/components/storefront/empty-state';
import { HorizontalScroller } from '@/components/storefront/horizontal-scroller';
import { OrderCard } from '@/components/storefront/order-card';
import { PageHeading } from '@/components/storefront/page-heading';
import { Pagination } from '@/components/storefront/pagination';

type OrdersPageProps = {
    orders?: Paginated<Order>;
    filter?: string;
    cartCount?: number;
};

const EMPTY_PAGE: Paginated<Order> = {
    data: [],
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: null,
    to: null,
    prev_page_url: null,
    next_page_url: null,
    links: [],
};

export default function OrdersPage({ orders = EMPTY_PAGE, filter = 'all' }: OrdersPageProps) {
    const visible = orders.data;

    const applyFilter = (value: string) => {
        router.get('/orders', value === 'all' ? {} : { filter: value }, { preserveScroll: true });
    };

    return (
        <FocusLayout title="My orders" backHref="/account">
            <Head title="My orders - Mobile Bazar" />

            <div className="flex flex-col gap-5">
                <PageHeading title="My orders" desktopOnly />

                <div className="flex flex-col gap-5">
                    {orders.total > 0 && (
                        <>
                            <p className="text-muted-foreground -mt-2 text-sm">
                                {orders.total} {orders.total === 1 ? 'order' : 'orders'}
                            </p>

                            <HorizontalScroller className="gap-2 pb-1">
                                {ORDER_FILTERS.map((f) => (
                                    <Button
                                        key={f.value}
                                        type="button"
                                        size="sm"
                                        variant={filter === f.value ? 'default' : 'outline'}
                                        aria-pressed={filter === f.value}
                                        onClick={() => applyFilter(f.value)}
                                        className="shrink-0 rounded-full"
                                    >
                                        {f.label}
                                    </Button>
                                ))}
                            </HorizontalScroller>
                        </>
                    )}

                    {visible.length > 0 ? (
                        <>
                            <AnimatedList className="grid gap-3 md:grid-cols-2 md:gap-4">
                                {visible.map((order) => (
                                    <AnimatedItem key={order.id}>
                                        <OrderCard order={order} />
                                    </AnimatedItem>
                                ))}
                            </AnimatedList>
                            <Pagination paginator={orders} />
                        </>
                    ) : (
                        <EmptyState
                            icon={Package}
                            title={orders.total === 0 && filter === 'all' ? 'No orders yet' : 'No orders here'}
                            description={
                                orders.total === 0 && filter === 'all'
                                    ? 'When you place an order, you will see it here.'
                                    : 'Try another filter to see your other orders.'
                            }
                            action={orders.total === 0 && filter === 'all' ? { label: 'Start shopping', href: '/products' } : undefined}
                        />
                    )}
                </div>
            </div>
        </FocusLayout>
    );
}
