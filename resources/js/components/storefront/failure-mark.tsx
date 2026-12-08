import { motion, useReducedMotion } from 'motion/react';

import { cn } from '@/lib/utils';

type FailureMarkProps = { className?: string };

/** Red circle that scales in, draws its cross, and gives one gentle shake. */
export function FailureMark({ className }: FailureMarkProps) {
    const reduceMotion = useReducedMotion();

    return (
        <div className={cn('relative flex size-28 items-center justify-center', className)}>
            <motion.span
                className="bg-destructive/10 flex size-24 items-center justify-center rounded-full"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
                <motion.span
                    className="bg-destructive flex size-16 items-center justify-center rounded-full text-white shadow-lg"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1, x: reduceMotion ? 0 : [0, -8, 8, -6, 6, -3, 3, 0] }}
                    transition={{
                        scale: { type: 'spring', stiffness: 380, damping: 18, delay: 0.1 },
                        x: { duration: 0.5, delay: 0.4, ease: 'easeInOut' },
                    }}
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="size-9"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={3}
                        strokeLinecap="round"
                        aria-hidden
                    >
                        <motion.path
                            d="M6 6l12 12"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.2, delay: 0.25, ease: 'easeOut' }}
                        />
                        <motion.path
                            d="M18 6L6 18"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.2, delay: 0.4, ease: 'easeOut' }}
                        />
                    </svg>
                </motion.span>
            </motion.span>
        </div>
    );
}