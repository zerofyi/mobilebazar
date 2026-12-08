/** Shared animation settings. Change them here and every animation follows. */

/** Fast start, soft landing. Feels quick and natural for UI. */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const DURATION = {
    fast: 0.15,
    base: 0.22,
    slow: 0.4,
} as const;

/** Small, snappy "pop" used by badges and the heart. */
export const SPRING_POP = { type: 'spring' as const, stiffness: 420, damping: 22 };