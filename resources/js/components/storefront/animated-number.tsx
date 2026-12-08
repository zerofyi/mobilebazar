import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect, useRef } from 'react';

import { formatPrice } from '@/lib/format';
import { EASE_OUT } from '@/lib/motion';
import { cn } from '@/lib/utils';

type AnimatedNumberProps = {
    value: number;
    /** How to show the number. Default is rupees: ₹1,299 */
    format?: (n: number) => string;
    duration?: number;
    className?: string;
};

/** A number that counts up or down to its new value instead of jumping. */
export function AnimatedNumber({ value, format = formatPrice, duration = 0.4, className }: AnimatedNumberProps) {
    const reduceMotion = useReducedMotion();
    const motionValue = useMotionValue(value);
    const text = useTransform(motionValue, (v: number) => format(Math.round(v)));
    const first = useRef(true);

    useEffect(() => {
        // the first value is shown as it is, later changes count to the new value
        if (first.current || reduceMotion) {
            first.current = false;
            motionValue.set(value);
            return;
        }
        const controls = animate(motionValue, value, { duration, ease: EASE_OUT });
        return () => controls.stop();
    }, [value, reduceMotion, duration, motionValue]);

    return <motion.span className={cn('tabular-nums', className)}>{text}</motion.span>;
}