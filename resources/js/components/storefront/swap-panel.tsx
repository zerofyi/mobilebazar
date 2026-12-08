import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';

import { EASE_OUT } from '@/lib/motion';
import { cn } from '@/lib/utils';

type SwapPanelProps = {
    /** When this changes, the old content fades out and the new content fades in. */
    id: string | number;
    children: ReactNode;
    className?: string;
};

/** Quick cross-fade for content that switches (e.g. delivery <-> pick-up). */
export function SwapPanel({ id, children, className }: SwapPanelProps) {
    return (
        <div className={cn('relative', className)}>
            <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                    key={id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                >
                    {children}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}