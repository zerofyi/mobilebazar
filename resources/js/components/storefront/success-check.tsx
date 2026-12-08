import { motion, useReducedMotion } from 'motion/react';

import { cn } from '@/lib/utils';

type SuccessCheckProps = { className?: string };

/** Green check that scales in, draws its tick, and sends out one soft ring. */
export function SuccessCheck({ className }: SuccessCheckProps) {
    const reduceMotion = useReducedMotion();

    return (
        <div className={cn('relative flex size-28 items-center justify-center', className)}>
            {!reduceMotion && (
                <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-green-600/25"
                    initial={{ scale: 0.6, opacity: 0.9 }}
                    animate={{ scale: 1.6, opacity: 0 }}
                    transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
                />
            )}

            <motion.span
                className="flex size-24 items-center justify-center rounded-full bg-green-600/10"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
                <motion.span
                    className="flex size-16 items-center justify-center rounded-full bg-green-600 text-white shadow-lg"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 18, delay: 0.1 }}
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="size-9"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                    >
                        <motion.path
                            d="M5 12.5l4.5 4.5L19 7.5"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.35, delay: 0.3, ease: 'easeOut' }}
                        />
                    </svg>
                </motion.span>
            </motion.span>
        </div>
    );
}