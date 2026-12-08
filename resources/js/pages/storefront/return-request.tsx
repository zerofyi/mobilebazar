import { Head, Link, useForm } from '@inertiajs/react';
import { Clock, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { COMMERCE_ENDPOINTS } from '@/config/commerce';
import { EXTRAS_ENDPOINTS, RETURN_REASONS, RETURN_RESOLUTIONS, RETURN_WINDOW_DAYS } from '@/config/extras';
import FocusLayout from '@/layouts/focus-layout';
import type { Order } from '@/types/commerce';

import { CheckoutSection } from '@/components/storefront/checkout-section';
import { EmptyState } from '@/components/storefront/empty-state';
import { FadeUp } from '@/components/storefront/fade-up';
import { FormField } from '@/components/storefront/form-field';
import { LineItem } from '@/components/storefront/line-item';
import { OptionCard, OptionCardGroup } from '@/components/storefront/option-card';
import { PageHeading } from '@/components/storefront/page-heading';
import { SplitActions } from '@/components/storefront/split-actions';
import { StickyActionBar } from '@/components/storefront/sticky-action-bar';
import { SubmitButton } from '@/components/storefront/submit-button';
import { SuccessCheck } from '@/components/storefront/success-check';

type ReturnRequestPageProps = { order: Order };

const DAY_MS = 24 * 60 * 60 * 1000;

export default function ReturnRequestPage({ order }: ReturnRequestPageProps) {

    const orderUrl = `${COMMERCE_ENDPOINTS.orders}/${order.id}`;

    const deliveredAt = order.timeline.find((s) => /delivered/i.test(s.label) && s.at)?.at ?? null;
    const daysSince = deliveredAt ? Math.floor((Date.now() - new Date(deliveredAt).getTime()) / DAY_MS) : null;
    const daysLeft = daysSince === null ? 0 : RETURN_WINDOW_DAYS - daysSince;
    const eligible = order.status === 'delivered' && daysSince !== null && daysLeft >= 0;

    const form = useForm<{ items: number[]; reason: string; resolution: string; details: string }>({
        items: order.items.length === 1 ? [order.items[0].id] : [],
        reason: '',
        resolution: 'replacement',
        details: '',
    });
    const { data, setData, errors, processing } = form;
    const [submitted, setSubmitted] = useState(false);

    const canSubmit = data.items.length > 0 && !!data.reason;
    const headingText = `Order #${order.number} · ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left to request`;

    const toggleItem = (id: number, checked: boolean) =>
        setData('items', checked ? [...data.items, id] : data.items.filter((i) => i !== id));

    const submit = (e?: FormEvent) => {
        e?.preventDefault();
        if (!canSubmit || processing) return;

        form.post(EXTRAS_ENDPOINTS.returnRequest(order.id), { preserveScroll: true, onSuccess: () => setSubmitted(true) });
    };

    // Desktop button (inside the form, so a submit button works). The sticky
    // bar below lives outside the form, so it keeps a plain button with onClick.
    const submitButton = (
        <SubmitButton processing={processing} disabled={!canSubmit}>
            Submit request
        </SubmitButton>
    );

    const stickySubmitButton = (
        <Button
            type="button"
            disabled={!canSubmit || processing}
            onClick={() => submit()}
            className="h-12 w-full rounded-full text-base"
        >
            {processing && <Loader2 className="size-5 animate-spin" />}
            Submit request
        </Button>
    );

    /* ---------- Not possible ---------- */
    if (!eligible) {
        return (
            <FocusLayout title="Return or replace" backHref={orderUrl}>
                <Head title="Return or replace - Mobile Bazar" />
                <EmptyState
                    icon={Clock}
                    title={order.status === 'delivered' ? 'Return window has closed' : 'Not delivered yet'}
                    description={
                        order.status === 'delivered'
                            ? `Returns and replacements are open for ${RETURN_WINDOW_DAYS} days after delivery. You can still contact us and we will try to help.`
                            : 'You can ask for a return or replacement once your order has been delivered.'
                    }
                    action={
                        order.status === 'delivered'
                            ? { label: 'Contact support', href: '/support' }
                            : { label: 'Back to order', href: orderUrl }
                    }
                />
            </FocusLayout>
        );
    }

    /* ---------- Done ---------- */
    if (submitted) {
        return (
            <FocusLayout title="Request received" showBack={false} desktopHeader="minimal" desktopLabel="Request received">
                <Head title="Request received - Mobile Bazar" />

                <div className="mx-auto flex max-w-md flex-col items-center gap-6 py-6 text-center md:py-12">
                    <SuccessCheck />

                    <FadeUp delay={0.45}>
                        <h2 className="text-2xl font-semibold tracking-tight">Request received</h2>
                        <p className="text-muted-foreground mt-2 text-sm">
                            Reference <span className="text-foreground font-medium">RR-{order.number}</span>. Our team
                            will call you within 24 hours to arrange the next step.
                        </p>
                    </FadeUp>

                    <FadeUp delay={0.55} className="w-full">
                        <SplitActions
                            secondary={<Link href="/products">Keep shopping</Link>}
                            primary={<Link href={orderUrl}>Back to order</Link>}
                        />
                    </FadeUp>
                </div>
            </FocusLayout>
        );
    }

    /* ---------- Form ---------- */
    return (
        <FocusLayout title="Return or replace" backHref={orderUrl} stickyBar>
            <Head title="Return or replace - Mobile Bazar" />

            <form onSubmit={submit} className="mx-auto flex w-full max-w-2xl flex-col gap-4">
                <PageHeading
                    title="Return or replace"
                    description={headingText}
                    mobileDescription={headingText}
                    desktopOnly
                />

                <CheckoutSection step={1} title="Which items?">
                    <div className="grid gap-2.5">
                        {order.items.map((item) => {
                            const id = `return-item-${item.id}`;
                            const checked = data.items.includes(item.id);
                            return (
                                <motion.div key={item.id} whileTap={{ scale: 0.985 }} transition={{ duration: 0.1 }}>
                                    <Label
                                        htmlFor={id}
                                        className="hover:bg-muted/50 relative flex cursor-pointer items-center gap-3 rounded-2xl border p-3 leading-normal font-normal transition-colors"
                                    >
                                        {/* the highlight fades and grows in when you tick the item */}
                                        <motion.span
                                            aria-hidden
                                            initial={false}
                                            animate={{ opacity: checked ? 1 : 0, scale: checked ? 1 : 0.97 }}
                                            transition={{ duration: 0.18 }}
                                            className="border-primary bg-primary/5 pointer-events-none absolute -inset-px rounded-2xl border-2"
                                        />
                                        <Checkbox
                                            id={id}
                                            className="relative"
                                            checked={checked}
                                            onCheckedChange={(value) => toggleItem(item.id, value === true)}
                                        />
                                        <LineItem {...item} href={undefined} className="relative min-w-0 flex-1" />
                                    </Label>
                                </motion.div>
                            );
                        })}
                    </div>
                    {errors.items && <p className="text-destructive text-xs">{errors.items}</p>}
                </CheckoutSection>

                <CheckoutSection step={2} title="What went wrong?">
                    <OptionCardGroup value={data.reason} onValueChange={(v) => setData('reason', v)} aria-label="Reason">
                        {RETURN_REASONS.map((reason) => (
                            <OptionCard key={reason.value} value={reason.value} selected={data.reason === reason.value}>
                                <p className="text-sm font-medium">{reason.label}</p>
                            </OptionCard>
                        ))}
                    </OptionCardGroup>
                    {errors.reason && <p className="text-destructive text-xs">{errors.reason}</p>}
                </CheckoutSection>

                <CheckoutSection step={3} title="What would you like?">
                    <OptionCardGroup
                        value={data.resolution}
                        onValueChange={(v) => setData('resolution', v)}
                        aria-label="Resolution"
                    >
                        {RETURN_RESOLUTIONS.map((option) => (
                            <OptionCard key={option.value} value={option.value} selected={data.resolution === option.value}>
                                <p className="text-sm font-semibold">{option.label}</p>
                                <p className="text-muted-foreground mt-0.5 text-xs">{option.description}</p>
                            </OptionCard>
                        ))}
                    </OptionCardGroup>
                </CheckoutSection>

                <CheckoutSection step={4} title="Tell us more" description="Optional, but it helps us act faster">
                    <FormField id="return-details" label="Details" error={errors.details}>
                        <Textarea
                            id="return-details"
                            rows={4}
                            maxLength={1000}
                            placeholder="Describe the problem..."
                            value={data.details}
                            onChange={(e) => setData('details', e.target.value)}
                            className="text-base md:text-sm"
                        />
                    </FormField>
                </CheckoutSection>

                {/* Desktop button */}
                <div className="hidden lg:block">{submitButton}</div>
            </form>

            {/* Phones: sticky button */}
            <StickyActionBar>{stickySubmitButton}</StickyActionBar>
        </FocusLayout>
    );
}