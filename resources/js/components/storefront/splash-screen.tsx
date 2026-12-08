import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

import { STORE_NAME } from '@/config/storefront';

import { LogoMark } from '@/components/storefront/logo';

/** The splash stays at least this long, so it never flashes by. */
const MIN_MS = 1400;
/** ...and never longer than this, even if the page is slow to finish. */
const MAX_MS = 4000;
const REDUCED_MIN_MS = 500;

/** Remembers that this browser tab has already seen it. */
const STORAGE_KEY = 'mb_splash_seen';

const shouldShow = (): boolean => {
    if (typeof window === 'undefined') return false;
    try {
        return window.sessionStorage.getItem(STORAGE_KEY) === null;
    } catch {
        return true;
    }
};

/**
 * Full-screen loading screen: a round logo with a spinning ring.
 * Shown once per browser session. Mount it once, in app.tsx.
 */
export function SplashScreen() {
    const reduceMotion = !!useReducedMotion();
    const [visible, setVisible] = useState(shouldShow);

    useEffect(() => {
        if (!visible) return;

        try {
            window.sessionStorage.setItem(STORAGE_KEY, '1');
        } catch {
            /* storage blocked: it may show again next time, which is harmless */
        }

        // no scrolling behind the splash
        const html = document.documentElement;
        const previousOverflow = html.style.overflow;
        html.style.overflow = 'hidden';

        const min = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? REDUCED_MIN_MS : MIN_MS;
        let minDone = false;
        let loaded = document.readyState === 'complete';

        const check = () => {
            if (minDone && loaded) setVisible(false);
        };
        const onLoad = () => {
            loaded = true;
            check();
        };

        const minTimer = setTimeout(() => {
            minDone = true;
            check();
        }, min);
        const maxTimer = setTimeout(() => setVisible(false), MAX_MS);
        if (!loaded) window.addEventListener('load', onLoad);

        return () => {
            clearTimeout(minTimer);
            clearTimeout(maxTimer);
            window.removeEventListener('load', onLoad);
            html.style.overflow = previousOverflow;
        };
    }, [visible]);

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    key="splash"
                    role="status"
                    aria-label={`Loading ${STORE_NAME}`}
                    className="bg-background fixed inset-0 z-[200] flex flex-col items-center justify-center gap-7"
                    exit={{ opacity: 0, transition: { duration: 0.35, ease: 'easeOut' } }}
                >
                    <div className="relative size-32">
                        {/* soft glow that pulses outwards */}
                        {!reduceMotion && (
                            <motion.span
                                aria-hidden
                                className="bg-primary/20 absolute inset-0 rounded-full"
                                animate={{ scale: [1, 1.4], opacity: [0.6, 0] }}
                                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                            />
                        )}

                        {/* the loading ring: a faint track with a bright arc spinning on it */}
                        <motion.svg
                            aria-hidden
                            viewBox="0 0 100 100"
                            className="absolute inset-0 size-full"
                            animate={reduceMotion ? undefined : { rotate: 360 }}
                            transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                        >
                            <circle cx="50" cy="50" r="46" fill="none" strokeWidth="3" className="stroke-muted" />
                            <circle
                                cx="50"
                                cy="50"
                                r="46"
                                fill="none"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeDasharray="72 217"
                                className="stroke-primary"
                            />
                        </motion.svg>

                        {/* the logo: pops in, then breathes gently */}
                        <motion.div
                            className="absolute inset-4"
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: reduceMotion ? 1 : [1, 1.05, 1], opacity: 1 }}
                            transition={{
                                opacity: { duration: 0.4 },
                                scale: reduceMotion
                                    ? { duration: 0.4 }
                                    : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
                            }}
                        >
                            <LogoMark className="size-full shadow-lg" />
                        </motion.div>
                    </div>

                    <motion.p
                        className="text-sm font-semibold tracking-[0.3em]"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.25 }}
                    >
                        {STORE_NAME}
                    </motion.p>
                </motion.div>
            )}
        </AnimatePresence>
    );
}