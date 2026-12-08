import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ShoppingCart, Zap } from 'lucide-react';
import type { MouseEvent } from 'react';

import { Button } from '@/components/ui/button';
import { useCartActions } from '@/hooks/use-cart-actions';

import { WhatsAppIcon } from './whatsapp-icon';

type BuyActionClusterProps = {
    productId: number;
    /** Selected colour / storage, passed through to Buy now. */
    color?: string | null;
    storage?: string | null;
    /** True once the product has been added (the cart button becomes a green tick). */
    added: boolean;
    outOfStock: boolean;
    /** wa.me link for this product. The button hides when no WhatsApp number is published. */
    chatUrl?: string | null;
    /** Add-to-cart handler (owns the fly-to-cart animation). */
    onAdd: (e: MouseEvent<HTMLButtonElement>) => void;
};

/**
 * [ cart icon ] [ WhatsApp ] [ Buy now ] — the same cluster for the desktop
 * column and the phone sticky bar on the product page.
 */
export function BuyActionCluster({
    productId,
    color,
    storage,
    added,
    outOfStock,
    chatUrl,
    onAdd,
}: BuyActionClusterProps) {
    const { buyNow } = useCartActions();

    return (
        <>
            {/*
              Add to cart: icon only. After adding, it becomes a green tick that
              opens the cart. The box has a fixed size, so nothing shifts while
              the icon swaps.
            */}
            <div className="relative size-12 shrink-0">
                <AnimatePresence initial={false}>
                    <motion.div
                        key={added ? 'added' : 'add'}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.14 }}
                        className="absolute inset-0"
                    >
                        {added ? (
                            <Button
                                asChild
                                variant="outline"
                                size="icon"
                                className="size-12 rounded-full border-green-600 text-green-600 shadow-none hover:text-green-600"
                            >
                                <Link href="/cart" aria-label="Added to cart. Go to cart" title="Added. Go to cart">
                                    <Check className="size-5" strokeWidth={2.5} />
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                disabled={outOfStock}
                                onClick={onAdd}
                                aria-label="Add to cart"
                                title="Add to cart"
                                className="border-primary text-primary hover:text-primary size-12 rounded-full shadow-none"
                            >
                                <ShoppingCart className="size-5" />
                            </Button>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* WhatsApp (only when the store publishes a number) */}
            {chatUrl && (
                <Button
                    asChild
                    variant="outline"
                    size="icon"
                    className="size-12 shrink-0 rounded-full border-[#25D366] text-[#25D366] shadow-none hover:text-[#25D366]"
                >
                    <a
                        href={chatUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Chat with us on WhatsApp"
                        title="Chat on WhatsApp"
                    >
                        <WhatsAppIcon className="size-6" />
                    </a>
                </Button>
            )}

            <Button
                type="button"
                disabled={outOfStock}
                onClick={() => buyNow(productId, 1, { color, storage })}
                className="h-12 flex-1 rounded-full text-base"
            >
                <Zap className="size-5" />
                Buy now
            </Button>
        </>
    );
}
