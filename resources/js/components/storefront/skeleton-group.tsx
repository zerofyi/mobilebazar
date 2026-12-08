import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

type SkeletonGroupProps = {
    children: ReactNode;
    className?: string;
    label?: string;
};

/**
 * One gentle pulse for a whole group of placeholders. A single animation for
 * the group (instead of one per block) keeps it smooth on cheap phones.
 */
export function SkeletonGroup({ children, className, label = 'Loading' }: SkeletonGroupProps) {
    const reduceMotion = useReducedMotion();

    return (
        <motion.div
            role="status"
            aria-busy="true"
            animate={reduceMotion ? undefined : { opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className={className}
        >
            <span className="sr-only">{label}...</span>
            {children}
        </motion.div>
    );
}