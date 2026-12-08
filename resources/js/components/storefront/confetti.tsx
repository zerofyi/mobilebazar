import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

type Piece = {
    id: number;
    x: number;
    peak: number;
    fall: number;
    rotate: number;
    delay: number;
    duration: number;
    size: number;
    color: string;
    dot: boolean;
};

const COLORS = ['var(--primary)', '#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#a855f7'];

const makePieces = (count: number): Piece[] =>
    Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const power = 70 + Math.random() * 120;

        return {
            id: i,
            x: Math.cos(angle) * power,
            // flies up and out first (biased upwards)...
            peak: Math.sin(angle) * power - 50,
            // ...then drops, like gravity
            fall: 90 + Math.random() * 90,
            rotate: (Math.random() - 0.5) * 720,
            delay: Math.random() * 0.08,
            duration: 1.1 + Math.random() * 0.5,
            size: 6 + Math.random() * 6,
            color: COLORS[i % COLORS.length],
            dot: Math.random() > 0.6,
        };
    });

type ConfettiProps = {
    count?: number;
    /** Seconds to wait before the burst (so it fires as the check lands). */
    delay?: number;
    className?: string;
};

/**
 * A light confetti burst, drawn with Motion (no extra library).
 * Put it inside a `relative` box: it bursts from that box's centre.
 * It is skipped when the device asks for reduced motion.
 */
export function Confetti({ count = 36, delay = 0.3, className }: ConfettiProps) {
    const reduceMotion = useReducedMotion();
    const [pieces, setPieces] = useState<Piece[]>([]);

    // created after mount so server and browser never disagree about random numbers
    useEffect(() => {
        if (reduceMotion) return;
        setPieces(makePieces(count));
        const cleanup = setTimeout(() => setPieces([]), 3000);
        return () => clearTimeout(cleanup);
    }, [count, reduceMotion]);

    if (reduceMotion || pieces.length === 0) return null;

    return (
        <div aria-hidden className={cn('pointer-events-none absolute top-1/2 left-1/2 size-0', className)}>
            {pieces.map((p) => (
                <motion.span
                    key={p.id}
                    className="absolute block"
                    style={{
                        width: p.size,
                        height: p.dot ? p.size : p.size * 0.45,
                        left: -p.size / 2,
                        top: -p.size / 2,
                        borderRadius: p.dot ? 9999 : 2,
                        backgroundColor: p.color,
                    }}
                    initial={{ x: 0, y: 0, rotate: 0, scale: 0, opacity: 1 }}
                    animate={{
                        x: p.x,
                        y: [0, p.peak, p.peak + p.fall],
                        rotate: p.rotate,
                        scale: 1,
                        opacity: [1, 1, 0],
                    }}
                    transition={{
                        delay: delay + p.delay,
                        x: { duration: p.duration, ease: 'easeOut' },
                        y: { duration: p.duration, times: [0, 0.45, 1], ease: ['easeOut', 'easeIn'] },
                        rotate: { duration: p.duration, ease: 'linear' },
                        scale: { duration: 0.15 },
                        opacity: { duration: p.duration, times: [0, 0.7, 1] },
                    }}
                />
            ))}
        </div>
    );
}