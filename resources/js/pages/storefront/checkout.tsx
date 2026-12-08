import { Head } from '@inertiajs/react';
import { Loader2, Plus, ShieldCheck, ShoppingBag, Store as StoreIcon, Truck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PAYMENT_METHODS } from '@/config/commerce';
import { useAccountActions } from '@/hooks/use-account-actions';
import FocusLayout from '@/layouts/focus-layout';
import { calcCartTotals, type CartTotals } from '@/lib/cart';
import { formatTime } from '@/lib/store-hours';
import type { Address, DeliveryMethod, PaymentMethod } from '@/types/commerce';
import type { CartLine, Store } from '@/types/storefront';

import { AddressDetails } from '@/components/storefront/address-card';
import { AddressFormSheet } from '@/components/storefront/address-form-sheet';
import { CheckoutSection } from '@/components/storefront/checkout-section';
import { CommerceLayout } from '@/components/storefront/commerce-layout';
import { EmptyState } from '@/components/storefront/empty-state';
import { LineItem } from '@/components/storefront/line-item';
import { OptionCard, OptionCardGroup } from '@/components/storefront/option-card';
import { PageHeading } from '@/components/storefront/page-heading';
import { PriceSummary } from '@/components/storefront/price-summary';
import { StickyTotalBar } from '@/components/storefront/sticky-total-bar';
import { SwapPanel } from '@/components/storefront/swap-panel';

type CheckoutPageProps = {
    items?: CartLine[];
    addresses?: Address[];
    stores?: Store[];
};

/** Payment methods offered for a delivery method. */
const paymentsFor = (method: DeliveryMethod) => PAYMENT_METHODS.filter((p) => !p.only || p.only === method);

export default function CheckoutPage({
    items = [],
    addresses = [],
    stores = [],
}: CheckoutPageProps) {
    const { placeOrder } = useAccountActions();

    const [method, setMethod] = useState<DeliveryMethod>('delivery');
    const [lines, setLines] = useState<CartLine[]>(items);
    const [addressList, setAddressList] = useState<Address[]>(addresses);
    const [addressId, setAddressId] = useState<string>(() => {
        const first = addresses.find((a) => a.isDefault) ?? addresses[0];
        return first ? String(first.id) : '';
    });
    const [storeId, setStoreId] = useState<string>(stores[0] ? String(stores[0].id) : '');
    const [payment, setPayment] = useState<PaymentMethod>('upi');
    const [sheetOpen, setSheetOpen] = useState(false);
    const [placing, setPlacing] = useState(false);

    // pick up fresh data when the server sends it
    useEffect(() => setLines(items), [items]);
    useEffect(() => {
        setAddressList(addresses);
        setAddressId((prev) => {
            if (prev && addresses.some((a) => String(a.id) === prev)) return prev;
            const first = addresses.find((a) => a.isDefault) ?? addresses[0];
            return first ? String(first.id) : '';
        });
    }, [addresses]);
    useEffect(() => {
        setStoreId((prev) => {
            if (prev && stores.some((s) => String(s.id) === prev)) return prev;
            return stores[0] ? String(stores[0].id) : '';
        });
    }, [stores]);

    const paymentOptions = paymentsFor(method);

    const totals: CartTotals = useMemo(() => {
        const base = calcCartTotals(lines);
        return method === 'pickup' ? { ...base, deliveryFee: 0, total: base.subtotal, toFreeDelivery: 0 } : base;
    }, [lines, method]);

    const changeMethod = (next: string) => {
        const value = next as DeliveryMethod;
        setMethod(value);
        // keep the chosen payment valid for the new method
        const allowed = paymentsFor(value);
        if (!allowed.some((p) => p.value === payment)) setPayment('upi');
    };

    const canPlace = method === 'delivery' ? !!addressId : !!storeId;

    const handlePlace = () => {
        if (!canPlace || placing) return;
        setPlacing(true);
        // The server redirects to /checkout/success on success; Inertia
        // follows it. Validation errors come back as form errors/toasts.
        placeOrder(
            {
                delivery_method: method,
                address_id: method === 'delivery' ? Number(addressId) : null,
                store_id: method === 'pickup' ? Number(storeId) : null,
                payment_method: payment,
            },
            () => setPlacing(false),
            () => setPlacing(false),
        );
    };

    const placeButton = (
        <Button
            type="button"
            disabled={!canPlace || placing}
            onClick={handlePlace}
            className="h-12 w-full rounded-full text-base"
        >
            {placing ? <Loader2 className="size-5 animate-spin" /> : <ShieldCheck className="size-5" />}
            Place order
        </Button>
    );

    if (lines.length === 0) {
        return (
            <FocusLayout title="Checkout" backHref="/cart" desktopHeader="minimal">
                <Head title="Checkout - Mobile Bazar" />
                <EmptyState
                    icon={ShoppingBag}
                    title="Nothing to checkout"
                    description="Add something to your cart first."
                    action={{ label: 'Start shopping', href: '/products' }}
                />
            </FocusLayout>
        );
    }

    return (
        <FocusLayout title="Checkout" backHref="/cart" desktopHeader="minimal" desktopLabel="Secure checkout" stickyBar>
            <Head title="Checkout - Mobile Bazar" />

            <div className="flex flex-col gap-5">
                <PageHeading title="Checkout" description="Almost there. Just a few details." desktopOnly />

                <CommerceLayout
                    sidebar={
                        <>
                            <Card className="gap-4 rounded-2xl p-4 shadow-none md:p-5">
                                <h2 className="text-base font-semibold">Items ({totals.count})</h2>
                                <div className="space-y-4">
                                    {lines.map((line) => (
                                        <LineItem
                                            key={line.id}
                                            name={line.product.name}
                                            href={line.product.href}
                                            image={line.product.image}
                                            brand={line.product.brand}
                                            quantity={line.quantity}
                                            price={line.product.price}
                                            condition={line.product.condition}
                                            variant={[line.color, line.storage].filter(Boolean).join(' · ') || null}
                                        />
                                    ))}
                                </div>
                            </Card>

                            <PriceSummary
                                title="Order summary"
                                mrpTotal={totals.mrpTotal}
                                discount={totals.discount}
                                deliveryFee={totals.deliveryFee}
                                total={totals.total}
                                count={totals.count}
                                subtotal={totals.subtotal}
                                toFreeDelivery={totals.toFreeDelivery}
                                showFreeDeliveryBanner={method !== 'pickup'}
                                showSavings
                                action={
                                    <div className="hidden lg:block">
                                        {placeButton}
                                        {!canPlace && (
                                            <p className="text-muted-foreground mt-2 text-center text-xs">
                                                {method === 'delivery' ? 'Add a delivery address to continue' : 'Choose a store to continue'}
                                            </p>
                                        )}
                                    </div>
                                }
                            />
                        </>
                    }
                >
                    {/* Left: steps */}
                    <div className="flex flex-col gap-4">
                        <CheckoutSection step={1} title="How do you want it?">
                            <OptionCardGroup value={method} onValueChange={changeMethod} aria-label="Delivery method">
                                <OptionCard value="delivery" selected={method === 'delivery'}>
                                    <p className="flex items-center gap-2 text-sm font-semibold">
                                        <Truck className="size-4" /> Home delivery
                                    </p>
                                    <p className="text-muted-foreground mt-0.5 text-xs">Delivered to your address in 2-4 days</p>
                                </OptionCard>
                                <OptionCard value="pickup" selected={method === 'pickup'}>
                                    <p className="flex items-center gap-2 text-sm font-semibold">
                                        <StoreIcon className="size-4" /> Pick up from store
                                    </p>
                                    <p className="text-muted-foreground mt-0.5 text-xs">Collect from a Mobile Bazar store. Always free.</p>
                                </OptionCard>
                            </OptionCardGroup>
                        </CheckoutSection>

                        {/* Address <-> store cross-fades when you switch */}
                        <SwapPanel id={method}>
                            {method === 'delivery' ? (
                                <CheckoutSection
                                    step={2}
                                    title="Delivery address"
                                    action={
                                        <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => setSheetOpen(true)}>
                                            <Plus className="size-4" />
                                            Add new
                                        </Button>
                                    }
                                >
                                    {addressList.length > 0 ? (
                                        <OptionCardGroup value={addressId} onValueChange={setAddressId} aria-label="Delivery address">
                                            {addressList.map((address) => (
                                                <OptionCard key={address.id} value={String(address.id)} selected={addressId === String(address.id)}>
                                                    <AddressDetails address={address} />
                                                </OptionCard>
                                            ))}
                                        </OptionCardGroup>
                                    ) : (
                                        <p className="text-muted-foreground text-sm">Add an address to continue.</p>
                                    )}
                                </CheckoutSection>
                            ) : (
                                <CheckoutSection step={2} title="Pick-up store" description="Choose where you will collect your order">
                                    <OptionCardGroup value={storeId} onValueChange={setStoreId} aria-label="Pick-up store">
                                        {stores.map((store) => (
                                            <OptionCard key={store.id} value={String(store.id)} selected={storeId === String(store.id)}>
                                                <p className="text-sm font-semibold">{store.name}</p>
                                                <p className="text-muted-foreground mt-0.5 text-xs">
                                                    {store.address}, {store.city}
                                                </p>
                                                {store.opensAt && store.closesAt && (
                                                    <p className="text-muted-foreground mt-0.5 text-xs">
                                                        Open {formatTime(store.opensAt)} - {formatTime(store.closesAt)}
                                                    </p>
                                                )}
                                            </OptionCard>
                                        ))}
                                    </OptionCardGroup>
                                </CheckoutSection>
                            )}
                        </SwapPanel>

                        <CheckoutSection step={3} title="Payment method">
                            <SwapPanel id={method}>
                                <OptionCardGroup value={payment} onValueChange={(v) => setPayment(v as PaymentMethod)} aria-label="Payment method">
                                    {paymentOptions.map(({ value, label, description, icon: Icon }) => (
                                        <OptionCard key={value} value={value} selected={payment === value}>
                                            <p className="flex items-center gap-2 text-sm font-semibold">
                                                <Icon className="size-4" /> {label}
                                            </p>
                                            <p className="text-muted-foreground mt-0.5 text-xs">{description}</p>
                                        </OptionCard>
                                    ))}
                                </OptionCardGroup>
                            </SwapPanel>
                        </CheckoutSection>
                    </div>
                </CommerceLayout>
            </div>

            {/* Phones: sticky place-order bar */}
            <StickyTotalBar total={totals.total} action={placeButton} />

            <AddressFormSheet open={sheetOpen} onOpenChange={setSheetOpen} />
        </FocusLayout>
    );
}
