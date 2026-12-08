import { motion, type Variants } from 'motion/react';
import type { ReactNode } from 'react';

import { EASE_OUT } from '@/lib/motion';

const itemVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT } },
};

type StaggerProps = {
    children: ReactNode;
    className?: string;
    /** Seconds between one item and the next. Keep it small. */
    gap?: number;
    /** Seconds to wait before the first item. */
    delay?: number;
};

/**
 * Items inside rise and fade in one after another.
 * Wrap each item in <StaggerItem>. Items can be nested inside other
 * components (a form, a list), they still join the sequence.
 */
export function Stagger({ children, className, gap = 0.06, delay = 0.05 }: StaggerProps) {
    return (
        <motion.div
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

type StaggerItemProps = {
    children: ReactNode;
    className?: string;
};

/** Outside a <Stagger> this does nothing and just shows its content. */
export function StaggerItem({ children, className }: StaggerItemProps) {
    return (
        <motion.div variants={itemVariants} className={className}>
            {children}
        </motion.div>
    );
}