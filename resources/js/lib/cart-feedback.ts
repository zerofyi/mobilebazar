import { createExternalStore } from '@/lib/store';

/**
 * Small store (outside React) that powers the add-to-cart animation:
 *  - which product photos are currently flying to the cart
 *  - a "bump" counter that makes the cart badge bounce
 *  - a pending counter kept for the badge API (the server count rules)
 */

export type Box = { left: number; top: number; width: number; height: number };

export type Flight = {
    id: number;
    image: string | null;
    from: Box;
    to: Box;
};

export type CartFeedback = {
    /** Reserved for optimistic badge bumps; the server count rules. */
    pending: number;
    /** Changes each time an item lands in the cart. Drives the bounce. */
    bumpKey: number;
    flights: Flight[];
};

const EMPTY: CartFeedback = { pending: 0, bumpKey: 0, flights: [] };

const store = createExternalStore<CartFeedback>(EMPTY);

export const subscribeCartFeedback = store.subscribe;
export const getCartFeedback = store.get;
export const getServerCartFeedback = store.getServerSnapshot;

let nextId = 1;
const targets = new Set<HTMLElement>();

/** Cart icons register themselves so we know where to fly to. */
export function registerCartTarget(el: HTMLElement): () => void {
    targets.add(el);
    return () => {
        targets.delete(el);
    };
}

/** The header has a phone cart icon and a desktop one. Pick the one on screen. */
const visibleTarget = (): HTMLElement | null =>
    Array.from(targets).find((el) => el.isConnected && el.getClientRects().length > 0) ?? null;

const toBox = (rect: DOMRect): Box => ({
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
});

/** A square of `size` px centred on `rect`. */
const squareAround = (rect: DOMRect, size: number): Box => ({
    left: rect.left + rect.width / 2 - size / 2,
    top: rect.top + rect.height / 2 - size / 2,
    width: size,
    height: size,
});

/** The item arrived: trigger the bounce. */
const land = (flights: Flight[]): CartFeedback => {
    const prev = store.get();
    return {
        // The real count comes from the server on the next page props.
        pending: prev.pending,
        bumpKey: prev.bumpKey + 1,
        flights,
    };
};

type FlyOptions = {
    /** Where the photo starts. */
    from: HTMLElement | null;
    image?: string | null;
    /**
     * Start as a square of this size (px), centred on `from`. Use it when
     * `from` is a wide button rather than the product photo itself.
     */
    size?: number;
};

export function flyToCart({ from, image, size }: FlyOptions): void {
    const target = visibleTarget();
    const source = from?.getBoundingClientRect();
    const reduceMotion =
        typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // No animation possible (or wanted): just count it.
    if (reduceMotion || !target || !source || source.width === 0) {
        store.set(land(store.get().flights));
        return;
    }

    store.set({
        ...store.get(),
        flights: [
            ...store.get().flights,
            {
                id: nextId++,
                image: image ?? null,
                from: size ? squareAround(source, size) : toBox(source),
                to: toBox(target.getBoundingClientRect()),
            },
        ],
    });
}

export function finishFlight(id: number): void {
    if (!store.get().flights.some((flight) => flight.id === id)) return;
    store.set(land(store.get().flights.filter((flight) => flight.id !== id)));
}
