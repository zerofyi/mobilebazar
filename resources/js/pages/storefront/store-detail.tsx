import { Head } from '@inertiajs/react';
import { Check, MapPin, Share2, Star, Store as StoreIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import FocusLayout from '@/layouts/focus-layout';
import { formatTime, storeStatus, todayHours } from '@/lib/store-hours';
import { storeHref } from '@/lib/stores';
import { cn } from '@/lib/utils';
import type { StoreDetail } from '@/types/stores';

import { Breadcrumbs } from '@/components/storefront/breadcrumbs';
import { FadeUp } from '@/components/storefront/fade-up';
import { HeaderIconButton } from '@/components/storefront/focus-header';
import { LinkList } from '@/components/storefront/link-list';
import { PillList } from '@/components/storefront/pill-list';
import { ProductGallery } from '@/components/storefront/product-gallery';
import { StickyActionBar } from '@/components/storefront/sticky-action-bar';
import { StoreActions } from '@/components/storefront/store-actions';
import { StoreDetailBlock } from '@/components/storefront/store-detail-block';
import { StoreHoursList } from '@/components/storefront/store-hours-list';
import { StoreMap } from '@/components/storefront/store-map';

type StoreDetailPageProps = {
    store: StoreDetail;
    /** Other stores, shown at the bottom. */
    stores?: StoreDetail[];
    cartCount?: number;
};

export default function StoreDetailPage({
    store,
    stores: otherStores = [],
    cartCount = 0,
}: StoreDetailPageProps) {

    const status = storeStatus(store);
    const today = todayHours(store);
    const images = store.images?.length ? store.images : store.image ? [store.image] : [];

    const handleShare = async () => {
        const data = { title: store.name, url: window.location.href };
        if (navigator.share) {
            try {
                await navigator.share(data);
            } catch {
                /* user closed the share sheet */
            }
        } else {
            await navigator.clipboard?.writeText(data.url);
        }
    };

    return (
        <FocusLayout
            title="Store details"
            backHref="/stores"
            cartCount={cartCount}
            stickyBar
            actions={
                <HeaderIconButton aria-label="Share this store" onClick={handleShare}>
                    <Share2 className="size-[18px]" />
                </HeaderIconButton>
            }
        >
            <Head title={`${store.name} - Mobile Bazar`} />

            <Breadcrumbs
                className="mb-4"
                items={[{ label: 'Home', href: '/' }, { label: 'Stores', href: '/stores' }, { label: store.name }]}
            />

            <div className="lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
                {/* sharedId: the photo flies in from the store card you tapped */}
                <ProductGallery
                    images={images}
                    alt={store.name}
                    sharedId={`store-${store.id}`}
                    aspectClassName="aspect-[4/3] sm:aspect-video"
                    className="lg:sticky lg:top-24 lg:self-start"
                />

                <div className="mt-5 flex flex-col gap-7 lg:mt-0">
                    {/* Name, status, address */}
                    <div className="flex flex-col gap-3">
                        <h2 className="text-xl leading-snug font-semibold tracking-tight md:text-2xl">{store.name}</h2>

                        <FadeUp delay={0.15} y={6} className="flex flex-col gap-3">
                            <div className="flex flex-wrap gap-2">
                                {status.text && (
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        'h-8 gap-1.5 rounded-full px-3 text-xs font-medium sm:text-sm',
                                        status.open && 'border-green-600/30 bg-green-600/10 text-green-700 dark:text-green-400',
                                    )}
                                >
                                    <span
                                        className={cn('size-1.5 rounded-full', status.open ? 'bg-green-600' : 'bg-muted-foreground/50')}
                                    />
                                    {status.text}
                                </Badge>
                                )}

                                {store.rating != null && (
                                    <Badge variant="outline" className="h-8 gap-1.5 rounded-full px-3 text-xs font-medium sm:text-sm">
                                        <Star className="size-4 fill-amber-400 text-amber-400" />
                                        {store.rating.toFixed(1)}
                                        {store.reviews != null && (
                                            <span className="text-muted-foreground font-normal">({store.reviews} reviews)</span>
                                        )}
                                    </Badge>
                                )}
                            </div>

                            <p className="text-muted-foreground flex items-start gap-2 text-sm leading-snug">
                                <MapPin className="mt-0.5 size-4 shrink-0" />
                                <span>
                                    {store.address}, {store.city}
                                    {store.pincode ? ` - ${store.pincode}` : ''}
                                </span>
                            </p>

                            {today && (
                                <p className="text-sm">
                                    <span className="text-muted-foreground">Today: </span>
                                    <span className="font-medium">
                                        {formatTime(today.opens)} - {formatTime(today.closes)}
                                    </span>
                                </p>
                            )}
                        </FadeUp>
                    </div>

                    {/* Desktop buttons (phones use the sticky bar) */}
                    <div className="hidden items-center gap-3 lg:flex">
                        <StoreActions store={store} />
                    </div>

                    {store.description && (
                        <StoreDetailBlock title="About this store">
                            <p className="text-muted-foreground text-sm leading-relaxed">{store.description}</p>
                        </StoreDetailBlock>
                    )}

                    {store.services && store.services.length > 0 && (
                        <StoreDetailBlock title="Services">
                            <PillList variant="secondary" items={store.services.map((service) => ({ label: service }))} />
                        </StoreDetailBlock>
                    )}

                    {store.hours && store.hours.length > 0 && (
                        <StoreDetailBlock title="Opening hours">
                            <StoreHoursList hours={store.hours} />
                        </StoreDetailBlock>
                    )}

                    <StoreDetailBlock title="Find us">
                        <StoreMap store={store} />
                    </StoreDetailBlock>

                    {store.facilities && store.facilities.length > 0 && (
                        <StoreDetailBlock title="Facilities">
                            <ul className="grid gap-2.5 sm:grid-cols-2">
                                {store.facilities.map((facility) => (
                                    <li key={facility} className="flex items-center gap-2.5 text-sm">
                                        <span className="bg-primary/10 text-primary flex size-6 shrink-0 items-center justify-center rounded-full">
                                            <Check className="size-3.5" />
                                        </span>
                                        {facility}
                                    </li>
                                ))}
                            </ul>
                        </StoreDetailBlock>
                    )}

                    {store.brands && store.brands.length > 0 && (
                        <StoreDetailBlock title="Brands available">
                            <PillList variant="secondary" items={store.brands.map((brand) => ({ label: brand }))} />
                        </StoreDetailBlock>
                    )}
                </div>
            </div>

            {otherStores.length > 0 && (
                <div className="mt-10 md:mt-14 lg:max-w-2xl">
                    <LinkList
                        title="Other stores"
                        items={otherStores.map((s) => ({
                            label: s.name,
                            description: `${s.address}, ${s.city}`,
                            href: storeHref(s),
                            icon: StoreIcon,
                        }))}
                    />
                </div>
            )}

            {/* Phones: Call | WhatsApp | Directions */}
            <StickyActionBar>
                <StoreActions store={store} />
            </StickyActionBar>
        </FocusLayout>
    );
}