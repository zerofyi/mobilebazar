import { motion } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';

import { EASE_OUT } from '@/lib/motion';

type ResultsFadeProps = {
    /** When this changes the content fades in again (e.g. the page URL). */
    id: string | number;
    children: ReactNode;
    className?: string;
};

/**
 * Fades new results in when `id` changes. The first render does not animate,
 * so it never stacks on top of the page's own fade-in.
 */
export function ResultsFade({ id, children, className }: ResultsFadeProps) {
    const mounted = useRef(false);

    useEffect(() => {
        mounted.current = true;
    }, []);

    return (
        <motion.div
            key={id}
            initial={mounted.current ? { opacity: 0, y: 6 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className={className}
        >
            {children}
        </motion.div>
    );
}