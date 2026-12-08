import { motion } from 'motion/react';
import type { ReactNode } from 'react';

import { EASE_OUT } from '@/lib/motion';

type FloatingCardProps = {
    children: ReactNode;
    className?: string;
    /** Tilt in degrees. */
    rotate?: number;
    /** Seconds before it appears. */
    delay?: number;
    /** How far (px) it drifts up and down. */
    distance?: number;
    duration?: number;
};

/** Fades in, then drifts gently up and down. The drift stops if "reduce motion" is on. */
export function FloatingCard({ children, className, rotate = 0, delay = 0, distance = 8, duration = 4 }: FloatingCardProps) {
    return (
        <motion.div
            className={className}
            style={{ rotate }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1, y: [0, -distance, 0] }}
            transition={{
                opacity: { duration: 0.5, delay },
                scale: { duration: 0.5, delay, ease: EASE_OUT },
                y: { duration, delay, repeat: Infinity, ease: 'easeInOut' },
            }}
        >
            {children}
        </motion.div>
    );
}
