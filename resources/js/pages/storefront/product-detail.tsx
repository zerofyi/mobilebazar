import { Head, Link } from '@inertiajs/react';
import { Heart, LifeBuoy, MoreVertical, RotateCcw, Share2, ShieldCheck, ShoppingCart, Truck } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type MouseEvent } from 'react';

import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { useCartActions } from '@/hooks/use-cart-actions';
import FocusLayout from '@/layouts/focus-layout';
import { flyToCart } from '@/lib/cart-feedback';
import { SPRING_POP } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { Product, ProductDetail } from '@/types/storefront';

import { BuyActionCluster } from '@/components/storefront/buy-action-cluster';
import { CartIconButton } from '@/components/storefront/cart-icon-button';
import { BulletList, DetailAccordionItem } from '@/components/storefront/detail-accordion-item';
import { DeviceHealth } from '@/components/storefront/device-health';
import { HeaderIconButton } from '@/components/storefront/focus-header';
import { HomeBreadcrumbs } from '@/components/storefront/home-breadcrumbs';
import { OptionChips } from '@/components/storefront/option-chips';
import { PriceTag } from '@/components/storefront/price-tag';
import { ProductFactChips } from '@/components/storefront/product-fact-chips';
import { ProductGallery } from '@/components/storefront/product-gallery';
import { ProductRail } from '@/components/storefront/product-rail';
import { SpecList } from '@/components/storefront/spec-list';
import { StickyActionBar } from '@/components/storefront/sticky-action-bar';

type ProductDetailPageProps = {
    product: ProductDetail;
    related?: Product[];
    cartCount?: number;
    inWishlist?: boolean;
    support?: { whatsapp?: string | null } | null;
};

export default function ProductDetailPage({
    product,
    related = [],
    cartCount = 0,
    inWishlist = false,
    support = null,
}: ProductDetailPageProps) {
    const { addToCart, toggleWishlist } = useCartActions();

    const [color, setColor] = useState<string | null>(product.colors?.[0] ?? null);
    const [storage, setStorage] = useState<string | null>(product.storage?.[0] ?? null);
    const [added, setAdded] = useState(false);
    const [liked, setLiked] = useState(inWishlist);
    const [heartPop, setHeartPop] = useState(0);

    const handleAdd = (e: MouseEvent<HTMLButtonElement>) => {
        // the product photo flies from the button to the cart icon
        flyToCart({ from: e.currentTarget, image: product.images[0] ?? product.image, size: 56 });
        addToCart({ productId: product.id, color, storage }, () => setAdded(true));
    };

    const handleWishlist = () => {
        const next = !liked;
        setLiked(next);
        setHeartPop((n) => n + 1);
        toggleWishlist(product.id, next);
    };

    const handleShare = async () => {
        const data = { title: product.name, url: window.location.href };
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

    const outOfStock = product.stock === 0;
    // Only the condition decides "used": new phones also report battery health (100%).
    const isUsed = product.condition === 'used';

    const chatUrl = support?.whatsapp
        ? `https://wa.me/${support.whatsapp}?text=${encodeURIComponent(
              `Hi, I am interested in ${product.name}`,
          )}`
        : null;

    const service = [
        { icon: Truck, title: product.deliveryText ?? 'Fast, safe delivery', text: 'Cash on delivery available' },
        { icon: ShieldCheck, title: product.warrantyText ?? 'Brand warranty included' },
        { icon: RotateCcw, title: '7-day replacement', text: 'If you face any issue with the device' },
    ];

    const moreMenu = (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <HeaderIconButton aria-label="More options">
                    <MoreVertical className="size-5" />
                </HeaderIconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem onSelect={handleShare}>
                    <Share2 />
                    Share
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="/cart">
                        <ShoppingCart />
                        Go to cart{cartCount > 0 ? ` (${cartCount})` : ''}
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="/support">
                        <LifeBuoy />
                        Help &amp; support
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );

    /**
     * Same buttons for the sticky phone bar and the desktop column:
     * [ cart icon ] [ WhatsApp ] [ Buy now ]
     */
    const buyButtons = (
        <BuyActionCluster
            productId={product.id}
            color={color}
            storage={storage}
            added={added}
            outOfStock={outOfStock}
            chatUrl={chatUrl}
            onAdd={handleAdd}
        />
    );

    return (
        <FocusLayout
            title="Product details"
            backHref="/products"
            // the cart icon is also where the product photo flies to
            actions={
                <>
                    <CartIconButton count={cartCount} />
                    {moreMenu}
                </>
            }
            cartCount={cartCount}
            stickyBar
        >
            <Head title={`${product.name} - Mobile Bazar`} />

            <HomeBreadcrumbs
                className="mb-4"
                items={[{ label: product.categoryName ?? 'All products', href: product.categoryHref ?? '/products' }, { label: product.name }]}
            />

            <div className="lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
                <ProductGallery
                    images={product.images}
                    alt={product.name}
                    sharedId={product.id}
                    className="lg:sticky lg:top-24 lg:self-start"
                />

                <div className="mt-5 flex flex-col gap-5 lg:mt-0">
                    {/* Name + wishlist */}
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            {product.brand && (
                                <p className="text-muted-foreground mb-1 text-xs font-medium tracking-wider uppercase">
                                    {product.brand}
                                </p>
                            )}
                            <h2 className="text-xl leading-snug font-semibold tracking-tight md:text-2xl">
                                {product.name}
                            </h2>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
                            aria-pressed={liked}
                            onClick={handleWishlist}
                            className="-mr-2 size-10 shrink-0 rounded-full"
                        >
                            <motion.span
                                key={heartPop}
                                initial={heartPop > 0 ? { scale: 0.5 } : false}
                                animate={{ scale: 1 }}
                                transition={SPRING_POP}
                                className="flex"
                            >
                                <Heart className={cn('size-6', liked && 'fill-destructive text-destructive')} />
                            </motion.span>
                        </Button>
                    </div>

                    {/* Price */}
                    <div>
                        <PriceTag price={product.price} mrp={product.mrp} size="lg" showSavings />
                        <p className="text-muted-foreground mt-1 text-xs">Inclusive of all taxes</p>
                    </div>

                    {/* Quick facts */}
                    <ProductFactChips product={product} />

                    <Separator />

                    {product.colors && product.colors.length > 0 && (
                        <OptionChips label="Select colour" options={product.colors} value={color} onChange={setColor} />
                    )}
                    {product.storage && product.storage.length > 0 && (
                        <OptionChips label="Select storage" options={product.storage} value={storage} onChange={setStorage} />
                    )}

                    {isUsed && (
                        <DeviceHealth
                            batteryHealth={product.batteryHealth}
                            imei={product.imei}
                            grade={product.grade}
                        />
                    )}

                    {/* Desktop buttons (phones use the sticky bar) */}
                    <div className="hidden items-center gap-3 lg:flex">{buyButtons}</div>

                    <Accordion type="multiple" defaultValue={['description']}>
                        {product.description && (
                            <DetailAccordionItem
                                value="description"
                                title="Description"
                                contentClassName="text-muted-foreground text-sm leading-relaxed"
                            >
                                {product.description}
                                {product.highlights && product.highlights.length > 0 && (
                                    <BulletList items={product.highlights} className="mt-3 space-y-1.5" />
                                )}
                            </DetailAccordionItem>
                        )}
                        {product.specs && product.specs.length > 0 && (
                            <DetailAccordionItem value="specs" title="Specifications">
                                <SpecList groups={product.specs} />
                            </DetailAccordionItem>
                        )}
                        {product.inBox && product.inBox.length > 0 && (
                            <DetailAccordionItem value="box" title="What is in the box">
                                <BulletList items={product.inBox} />
                            </DetailAccordionItem>
                        )}
                        <DetailAccordionItem value="service" title="Delivery &amp; warranty" className="border-b-0">
                            <ul className="space-y-3">
                                {service.map(({ icon: Icon, title, text }) => (
                                    <li key={title} className="flex items-start gap-3">
                                        <span className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full">
                                            <Icon className="size-4" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-medium">{title}</p>
                                            {text && <p className="text-muted-foreground text-xs">{text}</p>}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </DetailAccordionItem>
                    </Accordion>
                </div>
            </div>

            <div className="mt-10 md:mt-14">
                <ProductRail title="You may also like" href="/products" products={related} />
            </div>

            {/* Phones: cart icon | WhatsApp | buy now */}
            <StickyActionBar>{buyButtons}</StickyActionBar>
        </FocusLayout>
    );
}
