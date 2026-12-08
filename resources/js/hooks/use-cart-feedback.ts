import { useEffect, useRef, useSyncExternalStore } from 'react';

import {
    getCartFeedback,
    getServerCartFeedback,
    registerCartTarget,
    subscribeCartFeedback,
} from '@/lib/cart-feedback';

export const useCartFeedback = () =>
    useSyncExternalStore(subscribeCartFeedback, getCartFeedback, getServerCartFeedback);

/** The count to show: the server's count (plus any optimistic bump). */
export const useCartCount = (serverCount: number): number => serverCount + useCartFeedback().pending;

/** Put the returned ref on the cart icon so products know where to fly to. */
export function useCartTarget<T extends HTMLElement = HTMLElement>() {
    const ref = useRef<T>(null);

    useEffect(() => (ref.current ? registerCartTarget(ref.current) : undefined), []);

    return ref;
}