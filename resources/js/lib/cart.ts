import { CART_RULES } from '@/config/storefront';
import type { CartLine } from '@/types/storefront';

export type CartTotals = {
    count: number;
    mrpTotal: number;
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    /** How much more to add for free delivery (0 when already free). */
    toFreeDelivery: number;
};

export const calcCartTotals = (lines: CartLine[]): CartTotals => {
    const count = lines.reduce((n, l) => n + l.quantity, 0);
    const subtotal = lines.reduce((n, l) => n + l.product.price * l.quantity, 0);
    const mrpTotal = lines.reduce(
        (n, l) => n + Math.max(l.product.mrp ?? l.product.price, l.product.price) * l.quantity,
        0,
    );
    const free = subtotal === 0 || subtotal >= CART_RULES.freeDeliveryAbove;
    const deliveryFee = free ? 0 : CART_RULES.deliveryFee;

    return {
        count,
        mrpTotal,
        subtotal,
        discount: mrpTotal - subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        toFreeDelivery: free ? 0 : CART_RULES.freeDeliveryAbove - subtotal,
    };
};