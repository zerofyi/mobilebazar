import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type QuantityStepperProps = {
    value: number;
    onChange: (next: number) => void;
    min?: number;
    max?: number;
    className?: string;
};

/** The number slides up when it goes up and down when it goes down. */
const numberVariants = {
    enter: (direction: number) => ({ y: direction * 10, opacity: 0 }),
    center: { y: 0, opacity: 1 },
    exit: (direction: number) => ({ y: direction * -10, opacity: 0 }),
};

export function QuantityStepper({ value, onChange, min = 1, max = 10, className }: QuantityStepperProps) {
    const previous = useRef(value);
    const direction = value >= previous.current ? 1 : -1;

    useEffect(() => {
        previous.current = value;
    }, [value]);

    return (
        <div className={cn('inline-flex items-center rounded-full border', className)}>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 rounded-full"
                aria-label="Decrease quantity"
                disabled={value <= min}
                onClick={() => onChange(value - 1)}
            >
                <Minus className="size-3.5" />
            </Button>

            <span
                className="relative flex h-8 min-w-7 items-center justify-center overflow-hidden"
                aria-live="polite"
            >
                <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                    <motion.span
                        key={value}
                        custom={direction}
                        variants={numberVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.16 }}
                        className="text-sm font-medium tabular-nums"
                    >
                        {value}
                    </motion.span>
                </AnimatePresence>
            </span>

            <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 rounded-full"
                aria-label="Increase quantity"
                disabled={value >= max}
                onClick={() => onChange(value + 1)}
            >
                <Plus className="size-3.5" />
            </Button>
        </div>
    );
}