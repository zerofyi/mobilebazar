import { motion } from 'motion/react';

import { EASE_OUT } from '@/lib/motion';
import { formatTime, weekdayName } from '@/lib/store-hours';
import { cn } from '@/lib/utils';
import type { StoreHours } from '@/types/stores';

type StoreHoursListProps = { hours: StoreHours[] };

/** Weekly opening hours with today highlighted. Rows fade in as they scroll into view. */
export function StoreHoursList({ hours }: StoreHoursListProps) {
    const today = weekdayName().toLowerCase();

    return (
        <dl className="divide-y overflow-hidden rounded-2xl border">
            {hours.map((row, i) => {
                const isToday = row.day.toLowerCase() === today;
                const closed = !row.opens || !row.closes;

                return (
                    <motion.div
                        key={row.day}
                        initial={{ opacity: 0, x: -8 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: '-30px' }}
                        transition={{ duration: 0.25, delay: i * 0.04, ease: EASE_OUT }}
                        className={cn('flex items-center justify-between gap-4 px-4 py-3 text-sm', isToday && 'bg-primary/5')}
                    >
                        <dt className={cn(isToday ? 'font-semibold' : 'text-muted-foreground')}>
                            {row.day}
                            {isToday && (
                                <span className="bg-primary text-primary-foreground ml-2 rounded-full px-2 py-0.5 text-[10px] font-semibold">
                                    Today
                                </span>
                            )}
                        </dt>
                        <dd className={cn('font-medium', closed && 'text-muted-foreground')}>
                            {closed ? 'Closed' : `${formatTime(row.opens!)} - ${formatTime(row.closes!)}`}
                        </dd>
                    </motion.div>
                );
            })}
        </dl>
    );
}