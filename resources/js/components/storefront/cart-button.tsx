import { Link } from '@inertiajs/react';
import { ShoppingCart } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useCartCount, useCartTarget } from '@/hooks/use-cart-feedback';
import { cn } from '@/lib/utils';

import { CartBadge } from './cart-badge';

type CartButtonProps = {
    /** The count from the server. */
    count?: number;
    /** Bigger button, used in the phone header. */
    large?: boolean;
};

/** Header cart button: flying products land on it and its badge bounces. */
export function CartButton({ count = 0, large = false }: CartButtonProps) {
    const total = useCartCount(count);
    const target = useCartTarget<HTMLSpanElement>();

    return (
        <Button
            asChild
            variant="ghost"
            size="icon"
            className={cn('relative rounded-full', large && 'size-11')}
            aria-label={total > 0 ? `Cart, ${total} items` : 'Cart'}
        >
            <Link href="/cart">
                <span ref={target} className="flex">
                    <ShoppingCart className={large ? 'size-6' : 'size-5'} />
                </span>
                <CartBadge count={total} className={large ? 'top-0.5 right-0.5' : undefined} />
            </Link>
        </Button>
    );
}