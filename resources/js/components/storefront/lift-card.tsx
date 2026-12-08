import { motion, type Variants } from 'motion/react';
import type { ReactNode } from 'react';

import { EASE_OUT } from '@/lib/motion';

/**
 * Same feel as ProductCard: on a mouse the card lifts and its photo zooms;
 * on a phone a tap presses it down slightly.
 */
const SHADOW_REST = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
const SHADOW_HOVER = '0 10px 24px -12px rgba(0, 0, 0, 0.28)';

const liftVariants: Variants = {
    rest: { y: 0, scale: 1, boxShadow: SHADOW_REST, transition: { duration: 0.2, ease: EASE_OUT } },
    hover: { y: -4, scale: 1, boxShadow: SHADOW_HOVER, transition: { duration: 0.2, ease: EASE_OUT } },
    tap: { y: 0, scale: 0.975, boxShadow: SHADOW_REST, transition: { duration: 0.1 } },
};

const zoomVariants: Variants = {
    rest: { scale: 1, transition: { duration: 0.4, ease: EASE_OUT } },
    hover: { scale: 1.06, transition: { duration: 0.4, ease: EASE_OUT } },
    tap: { scale: 1.02, transition: { duration: 0.2 } },
};

type LiftProps = { children: ReactNode; className?: string };

/** Wrap a card in this. Give it the sizing classes and `rounded-2xl`. */
export function LiftCard({ children, className }: LiftProps) {
    return (
        <motion.div initial="rest" animate="rest" whileHover="hover" whileTap="tap" variants={liftVariants} className={className}>
            {children}
        </motion.div>
    );
}

/** Wrap the photo inside a LiftCard (inside an overflow-hidden box) so it zooms. */
export function LiftZoom({ children, className }: LiftProps) {
    return (
        <motion.div variants={zoomVariants} className={className}>
            {children}
        </motion.div>
    );
}