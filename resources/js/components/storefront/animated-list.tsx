import { AnimatePresence, motion } from 'motion/react';
import { forwardRef, type ReactNode } from 'react';

import { EASE_OUT } from '@/lib/motion';
import { cn } from '@/lib/utils';

type AnimatedListProps = {
    children: ReactNode;
    /** Put your grid / flex classes here. */
    className?: string;
    role?: string;
};

/**
 * A list or grid whose items fade in when added and fade out when removed,
 * while the others slide smoothly into the gap.
 * Children must be <AnimatedItem key={...}>.
 */
export function AnimatedList({ children, className, role }: AnimatedListProps) {
    return (
        <div role={role} className={cn('relative', className)}>
            <AnimatePresence mode="popLayout" initial={false}>
                {children}
            </AnimatePresence>
        </div>
    );
}

type AnimatedItemProps = {
    children: ReactNode;
    className?: string;
    role?: string;
};

export const AnimatedItem = forwardRef<HTMLDivElement, AnimatedItemProps>(({ children, className, role }, ref) => (
    <motion.div
        ref={ref}
        role={role}
        layout="position"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.2, ease: EASE_OUT }}
        className={className}
    >
        {children}
    </motion.div>
));
AnimatedItem.displayName = 'AnimatedItem';