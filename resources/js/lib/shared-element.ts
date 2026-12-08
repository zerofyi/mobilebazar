/**
 * Remembers where a product photo was on screen when you tapped its card, so
 * the product page can fly that photo into place (shared-element transition).
 */

export type SharedBox = { left: number; top: number; width: number; height: number };

type Captured = {
    id: string | number;
    src: string | null;
    box: SharedBox;
    at: number;
};

/** Ignore a captured element if the page took longer than this to open. */
const MAX_AGE_MS = 4000;

let captured: Captured | null = null;

export function captureSharedElement(id: string | number, src: string | null | undefined, el: HTMLElement | null): void {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    captured = {
        id,
        src: src ?? null,
        box: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
        at: Date.now(),
    };
}

/** Read-only check, safe to call while rendering. */
export function hasSharedElement(id: string | number): boolean {
    return captured !== null && captured.id === id && Date.now() - captured.at < MAX_AGE_MS;
}

/** Returns the captured element once, then forgets it. */
export function takeSharedElement(id: string | number): Captured | null {
    if (!hasSharedElement(id)) return null;
    const result = captured;
    captured = null;
    return result;
}