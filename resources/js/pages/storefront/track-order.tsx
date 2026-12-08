import { Head, Link, useForm } from '@inertiajs/react';
import { PackageSearch } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { INFO_ENDPOINTS } from '@/config/info';
import FocusLayout from '@/layouts/focus-layout';
import type { Order } from '@/types/commerce';

import { OrderItemsList } from '@/components/storefront/order-items-list';
import { OrderStatusHeader } from '@/components/storefront/order-status-header';
import { OrderTimeline } from '@/components/storefront/order-timeline';
import { PageHeading } from '@/components/storefront/page-heading';
import { Panel } from '@/components/storefront/panel';
import { SubmitButton } from '@/components/storefront/submit-button';
import { SwapPanel } from '@/components/storefront/swap-panel';
import { TextField } from '@/components/storefront/text-field';

type TrackOrderPageProps = {
    /** Sent by the server after a successful lookup. */
    order?: Order | null;
    /** True after a lookup that found nothing. */
    lookedUp?: boolean;
    cartCount?: number;
};

export default function TrackOrderPage({ order = null, lookedUp = false, cartCount = 0 }: TrackOrderPageProps) {
    const form = useForm({ number: '', phone: '' });
    const { data, setData, errors, processing } = form;

    const [result, setResult] = useState<Order | null>(order);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => setResult(order), [order]);
    useEffect(() => setNotFound(lookedUp && !order), [lookedUp, order]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        setNotFound(false);
        form.post(INFO_ENDPOINTS.trackOrder, { preserveScroll: true });
    };

    const trackAnother = () => {
        setResult(null);
        form.reset();
    };

    const destination =
        result?.deliveryMethod === 'pickup'
            ? result.store?.name
            : result?.address
              ? `${result.address.city} - ${result.address.pincode}`
              : null;

    return (
        <FocusLayout title="Track order" backHref="/" cartCount={cartCount}>
            <Head title="Track your order - Mobile Bazar" />

            <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
                <PageHeading
                    title="Track your order"
                    description="No login needed. Use the details from your order message."
                    desktopOnly
                />

                {/* The form and the result cross-fade into each other */}
                <SwapPanel id={result ? 'result' : 'form'}>
                    {!result ? (
                        <div className="flex flex-col gap-5">
                            <Card className="gap-5 rounded-2xl p-4 shadow-none md:p-6">
                                <span className="bg-primary/10 text-primary flex size-12 items-center justify-center rounded-full">
                                    <PackageSearch className="size-6" />
                                </span>

                                <form onSubmit={submit} className="space-y-4">
                                    <TextField
                                        id="track-number"
                                        label="Order number"
                                        placeholder="MB-1049"
                                        autoCapitalize="characters"
                                        autoComplete="off"
                                        required
                                        value={data.number}
                                        error={errors.number ?? (notFound ? 'We could not find an order with these details.' : undefined)}
                                        onChange={(e) => setData('number', e.target.value)}
                                    />
                                    <TextField
                                        id="track-phone"
                                        label="Mobile number"
                                        hint="The number you used when ordering"
                                        type="tel"
                                        inputMode="numeric"
                                        autoComplete="tel-national"
                                        maxLength={10}
                                        pattern="[0-9]{10}"
                                        value={data.phone}
                                        error={errors.phone}
                                        onChange={(e) => setData('phone', e.target.value.replace(/\D/g, ''))}
                                    />

                                    <SubmitButton processing={processing}>Track order</SubmitButton>
                                </form>
                            </Card>

                            <p className="text-muted-foreground text-center text-sm">
                                Have an account?{' '}
                                <Link href="/orders" className="text-primary font-medium">
                                    See all your orders
                                </Link>
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-5">
                            <div>
                                <p className="text-base font-semibold">Order #{result.number}</p>
                                <OrderStatusHeader order={result} />
                            </div>

                            <Panel title="Order status">
                                <OrderTimeline steps={result.timeline} />
                            </Panel>

                            <Panel>
                                <OrderItemsList items={result.items} linkItems={false} />
                                {destination && (
                                    <p className="text-muted-foreground border-t pt-4 text-sm">
                                        {result.deliveryMethod === 'pickup' ? 'Pick-up store: ' : 'Delivering to: '}
                                        <span className="text-foreground font-medium">{destination}</span>
                                    </p>
                                )}
                            </Panel>

                            <div className="grid grid-cols-2 gap-3">
                                <Button type="button" variant="outline" className="h-11 rounded-full" onClick={trackAnother}>
                                    Track another
                                </Button>
                                <Button asChild className="h-11 rounded-full">
                                    <Link href="/support">Need help?</Link>
                                </Button>
                            </div>
                        </div>
                    )}
                </SwapPanel>
            </div>
        </FocusLayout>
    );
}
