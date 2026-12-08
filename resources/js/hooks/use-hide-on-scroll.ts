import { useEffect, useState } from 'react';

type Options = {
    /** Turn the behaviour on or off (e.g. only on phones). */
    enabled?: boolean;
    /** Within this many px of the top, the bars are always visible. */
    topOffset?: number;
    /** Ignore scroll movements smaller than this, so a tiny wobble does nothing. */
    threshold?: number;
};

/**
 * Returns true while the page is being scrolled DOWN (hide the bars) and
 * false as soon as it is scrolled UP, from anywhere on the page.
 */
export function useHideOnScroll({ enabled = true, topOffset = 64, threshold = 10 }: Options = {}): boolean {
    const [hidden, setHidden] = useState(false);

    useEffect(() => {
        if (!enabled) {
            setHidden(false);
            return;
        }

        let lastY = Math.max(window.scrollY, 0);
        let frame = 0;

        const update = () => {
            frame = 0;

            const y = window.scrollY;
            const maxY = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);

            // iOS "rubber band" bounce at the top or bottom is not a real scroll
            if (y < 0 || y > maxY) return;

            if (y <= topOffset) {
                setHidden(false);
                lastY = y;
                return;
            }

            const diff = y - lastY;
            if (Math.abs(diff) < threshold) return;

            setHidden(diff > 0);
            lastY = y;
        };

        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, [enabled, topOffset, threshold]);

    return hidden;
}