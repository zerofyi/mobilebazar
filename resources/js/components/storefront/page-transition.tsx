import { router, usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';

import { EASE_OUT } from '@/lib/motion';

type Direction = 'forward' | 'back';

/** False until the first page has shown, so the very first load never animates. */
let hasNavigated = false;

/**
 * Where the visitor is going. A link or button click is "forward"; the
 * browser's back / forward buttons are "back". Going back feels best as a
 * quick fade with no movement.
 */
let direction: Direction = 'forward';

if (typeof window !== 'undefined') {
    window.addEventListener('popstate', () => {
        direction = 'back';
    });
    router.on('before', () => {
        direction = 'forward';
    });
}

type PageTransitionProps = {
    children: ReactNode;
    className?: string;
};

function Transition({ children, className }: PageTransitionProps) {
    // decided once, when the page first shows
    const [from] = useState<Direction | null>(() => (hasNavigated ? direction : null));

    useEffect(() => {
        hasNavigated = true;
    }, []);

    return (
        <motion.div
            data-page-transition
            initial={from === null ? false : from === 'forward' ? { opacity: 0, y: 10 } : { opacity: 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: from === 'back' ? 0.18 : 0.3, ease: EASE_OUT }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

/**
 * Fade + a small rise when a page opens. Keyed by the path (not the query), so
 * going from one product to another animates, but changing a filter or sort
 * on the same page does not.
 */
export function PageTransition({ children, className }: PageTransitionProps) {
    const { url } = usePage();
    const path = url.split('?')[0];

    return (
        <Transition key={path} className={className}>
            {children}
        </Transition>
    );
}