import { router } from '@inertiajs/react';
import { toast } from 'sonner';

import { ENDPOINTS } from '@/config/storefront';
import { deleteIfBackend, patchIfBackend, postIfBackend } from '@/lib/backend-action';

type AddPayload = {
    productId: number;
    quantity?: number;
    color?: string | null;
    storage?: string | null;
};

/**
 * Every cart / wishlist action lives here, so when the backend is ready you
 * change it in ONE place; every action is a real request.
 */
export function useCartActions() {
    const addToCart = (payload: AddPayload, onSuccess?: () => void) => {
        postIfBackend(
            ENDPOINTS.cart,
            {
                product_id: payload.productId,
                quantity: payload.quantity ?? 1,
                color: payload.color ?? null,
                storage: payload.storage ?? null,
            },
            { preserveScroll: true, onSuccess },
        );
    };

    const updateQuantity = (lineId: number, quantity: number) => {
        patchIfBackend(
            `${ENDPOINTS.cart}/${lineId}`,
            { quantity },
            { preserveScroll: true, preserveState: true },
        );
    };

    const removeItem = (lineId: number) => {
        deleteIfBackend(`${ENDPOINTS.cart}/${lineId}`, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const buyNow = (
        productId: number,
        quantity = 1,
        options?: { color?: string | null; storage?: string | null },
    ) => {
        postIfBackend(ENDPOINTS.buyNow, {
            product_id: productId,
            quantity,
            color: options?.color ?? null,
            storage: options?.storage ?? null,
        });
    };

    const toggleWishlist = (productId: number, next: boolean) => {
        // the heart has already changed on screen, so confirm it right away
        toast.success(next ? 'Added to wishlist' : 'Removed from wishlist', {
            action: next
                ? { label: 'View', onClick: () => router.visit('/wishlist') }
                : undefined,
        });

        if (next) {
            postIfBackend(
                ENDPOINTS.wishlist,
                { product_id: productId },
                { preserveScroll: true, preserveState: true },
            );
        } else {
            deleteIfBackend(`${ENDPOINTS.wishlist}/${productId}`, {
                preserveScroll: true,
                preserveState: true,
            });
        }
    };

    return { addToCart, updateQuantity, removeItem, buyNow, toggleWishlist };
}
