import { motion } from 'motion/react';
import { Check } from 'lucide-react';

import { formatDateTime } from '@/lib/date';
import { EASE_OUT, SPRING_POP } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { TimelineStep } from '@/types/commerce';

type OrderTimelineProps = { steps: TimelineStep[] };

/** Gap between steps, so the tracker "draws" top to bottom (kept small: 8 steps = half a second). */
const STAGGER = 0.06;

/** Vertical tracker. Steps with `at` are done, the first without it is "up next". */
export function OrderTimeline({ steps }: OrderTimelineProps) {
    const currentIndex = steps.findIndex((s) => !s.at);

    return (
        <ol>
            {steps.map((step, i) => {
                const done = !!step.at;
                const current = i === currentIndex;
                const last = i === steps.length - 1;
                const delay = Math.min(i, 8) * STAGGER;

                return (
                    <motion.li
                        key={`${step.label}-${i}`}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25, delay, ease: EASE_OUT }}
                        className="relative flex gap-3 pb-6 last:pb-0"
                    >
                        {/* Line to the next step: a grey track, filled in when this step is done */}
                        {!last && (
                            <span
                                aria-hidden
                                className="bg-border absolute top-6 left-[11px] h-[calc(100%-1.5rem)] w-0.5 overflow-hidden"
                            >
                                <motion.span
                                    className="bg-primary block size-full origin-top"
                                    initial={{ scaleY: 0 }}
                                    animate={{ scaleY: done ? 1 : 0 }}
                                    transition={{ duration: 0.3, delay: delay + 0.12, ease: EASE_OUT }}
                                />
                            </span>
                        )}

                        <span
                            className={cn(
                                'relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border-2',
                                done
                                    ? 'bg-primary border-primary text-primary-foreground'
                                    : current
                                      ? 'border-primary bg-background'
                                      : 'border-border bg-background',
                            )}
                        >
                            {done ? (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ ...SPRING_POP, delay: delay + 0.1 }}
                                    className="flex"
                                >
                                    <Check className="size-3.5" strokeWidth={3} />
                                </motion.span>
                            ) : current ? (
                                <motion.span
                                    className="bg-primary size-2 rounded-full"
                                    animate={{ scale: [1, 1.5, 1], opacity: [1, 0.6, 1] }}
                                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                                />
                            ) : null}
                        </span>

                        <div className="min-w-0 pt-0.5">
                            <p className={cn('text-sm font-medium', !done && !current && 'text-muted-foreground')}>
                                {step.label}
                            </p>
                            {step.description && (
                                <p className="text-muted-foreground mt-0.5 text-xs">{step.description}</p>
                            )}
                            {step.at && <p className="text-muted-foreground mt-0.5 text-xs">{formatDateTime(step.at)}</p>}
                        </div>
                    </motion.li>
                );
            })}
        </ol>
    );
}