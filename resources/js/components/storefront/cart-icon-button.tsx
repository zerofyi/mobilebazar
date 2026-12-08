import { Link } from '@inertiajs/react';
import { ShoppingCart } from 'lucide-react';

import { useCartCount, useCartTarget } from '@/hooks/use-cart-feedback';

import { CartBadge } from './cart-badge';
import { HeaderIconButton } from './focus-header';

type CartIconButtonProps = { count?: number };

/** Cart button for the phone top bar on focus pages. */
export function CartIconButton({ count = 0 }: CartIconButtonProps) {
    const total = useCartCount(count);
    const target = useCartTarget<HTMLSpanElement>();

    return (
        <HeaderIconButton asChild aria-label={total > 0 ? `Cart, ${total} items` : 'Cart'} className="relative">
            <Link href="/cart">
                <span ref={target} className="flex">
                    <ShoppingCart className="size-[18px]" />
                </span>
                <CartBadge count={total} className="-top-1 -right-1" />
            </Link>
        </HeaderIconButton>
    );
}