/**
 * Tiny external store (state that lives outside React) shared by the
 * theme store and the cart-feedback store. One subscribe/get/set trio,
 * so every store behaves the same and `useSyncExternalStore` just works.
 */
export type ExternalStore<T> = {
    subscribe: (listener: () => void) => () => void;
    get: () => T;
    set: (next: T | ((prev: T) => T)) => void;
    getServerSnapshot: () => T;
};

export function createExternalStore<T>(initial: T): ExternalStore<T> {
    let value = initial;
    const listeners = new Set<() => void>();

    return {
        subscribe: (listener) => {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
        get: () => value,
        set: (next) => {
            const resolved =
                typeof next === 'function'
                    ? (next as (prev: T) => T)(value)
                    : next;
            if (Object.is(resolved, value)) return;
            value = resolved;
            listeners.forEach((listener) => listener());
        },
        getServerSnapshot: () => initial,
    };
}
