import { motion } from 'motion/react';
import type { ReactNode } from 'react';

import { EASE_OUT } from '@/lib/motion';

type FadeUpProps = {
    children: ReactNode;
    /** Seconds to wait before starting. */
    delay?: number;
    /** How far (px) it rises while fading in. */
    y?: number;
    className?: string;
};

export function FadeUp({ children, delay = 0, y = 12, className }: FadeUpProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay, ease: EASE_OUT }}
            className={className}
        >
            {children}
        </motion.div>
    );
}