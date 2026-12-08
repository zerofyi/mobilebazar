import { Link } from '@inertiajs/react';
import { AnimatePresence, motion, type Variants } from 'motion/react';
import {
    BatteryFull,
    BatteryLow,
    BatteryMedium,
    Check,
    Flame,
    Heart,
    ShoppingCart,
    Star,
    TrendingUp,
    Trophy,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCartActions } from '@/hooks/use-cart-actions';
import { flyToCart } from '@/lib/cart-feedback';
import { discountPercent, formatCompact, formatPrice, maskImei } from '@/lib/format';
import { EASE_OUT, SPRING_POP } from '@/lib/motion';
import { captureSharedElement } from '@/lib/shared-element';
import { cn } from '@/lib/utils';
import type { Product, ProductBadge } from '@/types/storefront';

import { AppImage } from './app-image';

const BADGES: Record<ProductBadge, { label: string; icon: LucideIcon }> = {
    'best-seller': { label: 'Best Seller', icon: Trophy },
    trending: { label: 'Trending', icon: TrendingUp },
    popular: { label: 'Popular', icon: Flame },
};

function batteryMeta(health: number): { icon: LucideIcon; color: string } {
    if (health >= 85) return { icon: BatteryFull, color: 'text-green-400' };
    if (health >= 70) return { icon: BatteryMedium, color: 'text-amber-400' };
    return { icon: BatteryLow, color: 'text-red-400' };
}

/* ---- Animation ---- */

const SHADOW_REST = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
const SHADOW_HOVER = '0 10px 24px -12px rgba(0, 0, 0, 0.28)';

/** Hover works on mouse only. Phones get the quick press-down ("tap"). */
const cardVariants: Variants = {
    rest: { y: 0, scale: 1, boxShadow: SHADOW_REST, transition: { duration: 0.2, ease: EASE_OUT } },
    hover: { y: -4, scale: 1, boxShadow: SHADOW_HOVER, transition: { duration: 0.2, ease: EASE_OUT } },
    tap: { y: 0, scale: 0.975, boxShadow: SHADOW_REST, transition: { duration: 0.1 } },
};

const imageVariants: Variants = {
    rest: { scale: 1, transition: { duration: 0.4, ease: EASE_OUT } },
    hover: { scale: 1.06, transition: { duration: 0.4, ease: EASE_OUT } },
    tap: { scale: 1.02, transition: { duration: 0.2 } },
};

type ProductCardProps = {
    product: Product;
    className?: string;
    wishlisted?: boolean;
    onToggleWishlist?: (product: Product, next: boolean) => void;
    /** Round cart button next to the price. Rails and grids turn it on. */
    showAddToCart?: boolean;
};

export function ProductCard({
    product,
    className,
    wishlisted = false,
    onToggleWishlist,
    showAddToCart = false,
}: ProductCardProps) {
    const { addToCart, toggleWishlist: saveWishlist } = useCartActions();
    const imageRef = useRef<HTMLDivElement>(null);

    const [liked, setLiked] = useState(wishlisted);
    const [heartPop, setHeartPop] = useState(0);
    const [added, setAdded] = useState(false);

    const off = discountPercent(product.price, product.mrp);
    const badge = product.badge ? BADGES[product.badge] : null;
    const battery = product.batteryHealth != null ? batteryMeta(product.batteryHealth) : null;
    const hasBottomChips = battery !== null || !!product.imei;

    // show the tick for a moment, then go back to the cart icon
    useEffect(() => {
        if (!added) return;
        const timer = setTimeout(() => setAdded(false), 1600);
        return () => clearTimeout(timer);
    }, [added]);

    const toggleWishlist = () => {
        const next = !liked;
        setLiked(next);
        setHeartPop((n) => n + 1);
        saveWishlist(product.id, next); // saves it and shows the toast
        onToggleWishlist?.(product, next);
    };

    const handleAdd = () => {
        if (added) return;
        flyToCart({ from: imageRef.current, image: product.image });
        addToCart({ productId: product.id });
        setAdded(true);
    };

    return (
        <motion.div
            initial="rest"
            animate="rest"
            whileHover="hover"
            whileTap="tap"
            variants={cardVariants}
            className={cn('relative rounded-2xl', className)}
        >
            <Card className="bg-card relative h-full gap-0 overflow-hidden rounded-2xl border p-0 shadow-none">
                {/* Image */}
                <div ref={imageRef} className="bg-muted relative aspect-square overflow-hidden">
                    <motion.div variants={imageVariants} className="flex size-full items-center justify-center">
                        <AppImage
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            className="size-full object-cover"
                        />
                    </motion.div>

                    {/* soft shade so the bottom chips stay readable */}
                    {hasBottomChips && (
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/50 to-transparent" />
                    )}

                    {/* Top-left: Best seller / Trending / Popular */}
                    {badge && (
                        <span className="bg-primary text-primary-foreground absolute top-2 left-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] leading-none font-semibold shadow-sm">
                            <badge.icon className="size-3" />
                            {badge.label}
                        </span>
                    )}

                    {/* Top-right: New / Used */}
                    {product.condition && (
                        <span
                            className={cn(
                                'absolute top-2 right-2 rounded-full px-2.5 py-1 text-[10px] leading-none font-semibold tracking-wide uppercase shadow-sm',
                                product.condition === 'new'
                                    ? 'bg-green-600 text-white'
                                    : 'bg-amber-400 text-amber-950',
                            )}
                        >
                            {product.condition}
                        </span>
                    )}

                    {/* Bottom row: battery health (left) + masked IMEI (right) */}
                    {hasBottomChips && (
                        <div className="absolute inset-x-1.5 bottom-1.5 flex items-end justify-between gap-1.5">
                            {battery && (
                                <span
                                    title="Battery health"
                                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-black/60 px-1.5 py-1 text-[10px] leading-none font-semibold text-white backdrop-blur"
                                >
                                    <battery.icon className={cn('size-3.5', battery.color)} />
                                    {product.batteryHealth}%
                                </span>
                            )}

                            {product.imei && (
                                <span
                                    title="IMEI"
                                    className="ml-auto min-w-0 rounded-lg bg-black/60 px-1.5 py-1 text-white backdrop-blur"
                                >
                                    <span className="block text-[7px] leading-none tracking-widest opacity-70">
                                        IMEI
                                    </span>
                                    <span className="mt-0.5 block truncate font-mono text-[8px] leading-none tracking-tighter">
                                        {maskImei(product.imei)}
                                    </span>
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Details */}
                <CardContent className="flex flex-1 flex-col gap-1.5 p-3">
                    <div className="flex min-h-5 items-center justify-between gap-2">
                        <p className="text-muted-foreground truncate text-[11px] font-medium tracking-wider uppercase">
                            {product.brand}
                        </p>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
                            aria-pressed={liked}
                            onClick={toggleWishlist}
                            className="relative z-10 -mr-1.5 size-7 shrink-0 rounded-full"
                        >
                            <motion.span
                                key={heartPop}
                                initial={heartPop > 0 ? { scale: 0.5 } : false}
                                animate={{ scale: 1 }}
                                transition={SPRING_POP}
                                className="flex"
                            >
                                <Heart className={cn('size-4', liked && 'fill-destructive text-destructive')} />
                            </motion.span>
                        </Button>
                    </div>

                    {/* Stretched link: whole card is clickable, the buttons stay above it */}
                    <Link
                        href={product.href}
                        onClick={() => captureSharedElement(product.id, product.image, imageRef.current)}
                        className="line-clamp-2 min-h-10 text-sm leading-5 font-medium after:absolute after:inset-0"
                    >
                        {product.name}
                    </Link>

                    {product.rating != null && (
                        <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-md bg-green-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                                {product.rating.toFixed(1)}
                                <Star className="size-3 fill-white" />
                            </span>
                            {product.reviews != null && (
                                <span className="text-muted-foreground text-xs">
                                    ({formatCompact(product.reviews)})
                                </span>
                            )}
                        </div>
                    )}

                    <div className="mt-auto flex items-end justify-between gap-2 pt-0.5">
                        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                            <span className="text-base font-semibold tracking-tight">
                                {formatPrice(product.price)}
                            </span>
                            {off > 0 && (
                                <>
                                    <span className="text-muted-foreground text-xs line-through">
                                        {formatPrice(product.mrp!)}
                                    </span>
                                    <span className="text-xs font-medium text-green-600">{off}% off</span>
                                </>
                            )}
                        </div>

                        {showAddToCart && (
                            <Button
                                type="button"
                                size="icon"
                                variant={added ? 'secondary' : 'default'}
                                aria-label={added ? 'Added to cart' : `Add ${product.name} to cart`}
                                onClick={handleAdd}
                                className="relative z-10 size-9 shrink-0 rounded-full shadow-sm"
                            >
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.span
                                        key={added ? 'added' : 'add'}
                                        initial={{ scale: 0.4, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.4, opacity: 0 }}
                                        transition={{ duration: 0.12 }}
                                        className="flex"
                                    >
                                        {added ? <Check className="size-4" /> : <ShoppingCart className="size-4" />}
                                    </motion.span>
                                </AnimatePresence>
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}