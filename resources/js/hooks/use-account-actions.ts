import { COMMERCE_ENDPOINTS as E } from '@/config/commerce';
import { ENDPOINTS } from '@/config/storefront';
import { deleteIfBackend, patchIfBackend, postIfBackend } from '@/lib/backend-action';

export type PlaceOrderPayload = {
    delivery_method: 'delivery' | 'pickup';
    address_id: number | null;
    store_id: number | null;
    payment_method: string;
};

/**
 * Orders and addresses actions in one place.
 * Every action is a real request to the storefront endpoints.
 */
export function useAccountActions() {
    const placeOrder = (payload: PlaceOrderPayload, onFinish?: () => void, onSuccess?: () => void) => {
        postIfBackend(ENDPOINTS.checkout, payload, { onFinish, onSuccess });
    };

    const cancelOrder = (orderId: number, onDone?: () => void) => {
        postIfBackend(`${E.orders}/${orderId}/cancel`, {}, { preserveScroll: true, onSuccess: onDone });
    };

    const deleteAddress = (id: number) => {
        deleteIfBackend(`${E.addresses}/${id}`, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const setDefaultAddress = (id: number) => {
        patchIfBackend(
            `${E.addresses}/${id}/default`,
            {},
            { preserveScroll: true, preserveState: true },
        );
    };

    return { placeOrder, cancelOrder, deleteAddress, setDefaultAddress };
}
