import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

import { Badge } from '@/components/ui/badge';
import { useCartFeedback } from '@/hooks/use-cart-feedback';
import { SPRING_POP } from '@/lib/motion';
import { cn } from '@/lib/utils';

type CartBadgeProps = {
    count: number;
    /** Position it on the button. */
    className?: string;
};

/** Cart count. Pops in when the first item arrives and bounces on every add. */
export function CartBadge({ count, className }: CartBadgeProps) {
    const reduceMotion = useReducedMotion();
    const { bumpKey } = useCartFeedback();
    const [scope, animate] = useAnimate();
    const lastBump = useRef(bumpKey);

    useEffect(() => {
        if (bumpKey === lastBump.current) return;
        lastBump.current = bumpKey;
        if (reduceMotion || !scope.current) return;

        animate(scope.current, { scale: [1, 1.55, 0.9, 1] }, { duration: 0.42, ease: 'easeOut' });
    }, [bumpKey, reduceMotion, animate, scope]);

    return (
        <AnimatePresence initial={false}>
            {count > 0 && (
                <motion.span
                    key="badge"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={SPRING_POP}
                    className={cn('pointer-events-none absolute -top-0.5 -right-0.5', className)}
                >
                    <span ref={scope} className="flex">
                        <Badge variant="destructive" className="h-4 min-w-4 justify-center rounded-full px-1 text-[10px]">
                            {count}
                        </Badge>
                    </span>
                </motion.span>
            )}
        </AnimatePresence>
    );
}