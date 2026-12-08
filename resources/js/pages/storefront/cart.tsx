import { Head, Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { ShoppingBag } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ENDPOINTS } from '@/config/storefront';
import { useCartActions } from '@/hooks/use-cart-actions';
import FocusLayout from '@/layouts/focus-layout';
import { calcCartTotals } from '@/lib/cart';
import { EASE_OUT } from '@/lib/motion';
import type { CartLine } from '@/types/storefront';

import { CartItemRow } from '@/components/storefront/cart-item-row';
import { CommerceLayout } from '@/components/storefront/commerce-layout';
import { EmptyState } from '@/components/storefront/empty-state';
import { PageHeading } from '@/components/storefront/page-heading';
import { PriceSummary } from '@/components/storefront/price-summary';
import { StickyTotalBar } from '@/components/storefront/sticky-total-bar';

type CartPageProps = { items?: CartLine[] };

export default function CartPage({ items = [] }: CartPageProps) {
    const { updateQuantity, removeItem } = useCartActions();
    const [lines, setLines] = useState<CartLine[]>(items);

    // pick up fresh data when the server sends it
    useEffect(() => setLines(items), [items]);

    const totals = useMemo(() => calcCartTotals(lines), [lines]);

    const changeQuantity = (id: number, quantity: number) => {
        setLines((prev) => prev.map((l) => (l.id === id ? { ...l, quantity } : l)));
        updateQuantity(id, quantity);
    };

    const remove = (id: number) => {
        setLines((prev) => prev.filter((l) => l.id !== id));
        removeItem(id);
    };

    const checkoutButton = (
        <Button asChild className="h-12 w-full rounded-full text-base">
            <Link href={ENDPOINTS.checkout}>Proceed to checkout</Link>
        </Button>
    );

    const title = totals.count > 0 ? `My cart (${totals.count})` : 'My cart';

    return (
        <FocusLayout title={title} backHref="/" cartCount={totals.count} stickyBar={lines.length > 0}>
            <Head title="My cart - Mobile Bazar" />

            {lines.length === 0 ? (
                <EmptyState
                    icon={ShoppingBag}
                    title="Your cart is empty"
                    description="Looks like you have not added anything yet. Find something you love."
                    action={{ label: 'Start shopping', href: '/products' }}
                />
            ) : (
                <div className="flex flex-col gap-5">
                    <PageHeading
                        title="My cart"
                        description={`${totals.count} ${totals.count === 1 ? 'item' : 'items'}`}
                        desktopOnly
                    />

                    <CommerceLayout
                        sidebar={
                            <PriceSummary
                                title="Order summary"
                                mrpTotal={totals.mrpTotal}
                                discount={totals.discount}
                                deliveryFee={totals.deliveryFee}
                                total={totals.total}
                                count={totals.count}
                                subtotal={totals.subtotal}
                                toFreeDelivery={totals.toFreeDelivery}
                                showFreeDeliveryBanner
                                showSavings
                                action={<div className="hidden lg:block">{checkoutButton}</div>}
                            />
                        }
                    >
                        <Card className="gap-0 divide-y overflow-hidden rounded-2xl py-0 shadow-none">
                            {/* A removed item fades and collapses, and the ones below slide up */}
                            <AnimatePresence initial={false}>
                                {lines.map((line) => (
                                    <motion.div
                                        key={line.id}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.22, ease: EASE_OUT }}
                                        className="overflow-hidden"
                                    >
                                        <CartItemRow
                                            line={line}
                                            onQuantityChange={changeQuantity}
                                            onRemove={remove}
                                        />
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </Card>
                    </CommerceLayout>

                    {/* Phones: sticky checkout */}
                    <StickyTotalBar total={totals.total} action={checkoutButton} />
                </div>
            )}
        </FocusLayout>
    );
}
