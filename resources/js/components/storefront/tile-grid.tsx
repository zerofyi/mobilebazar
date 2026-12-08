import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { Stagger } from './stagger';

type TileGridProps = {
    children: ReactNode;
    /** Grid column classes, e.g. "grid-cols-2 md:grid-cols-3 lg:grid-cols-4". */
    cols: string;
    className?: string;
    /** When set, the grid is a Stagger so tiles rise one after another. */
    stagger?: { gap?: number; delay?: number };
};

/** Shared tile grid (categories, brands): gap-3, md:gap-4, column counts via `cols`. */
export function TileGrid({ children, cols, className, stagger }: TileGridProps) {
    const classes = cn('grid gap-3 md:gap-4', cols, className);

    if (stagger) {
        return (
            <Stagger gap={stagger.gap} delay={stagger.delay} className={classes}>
                {children}
            </Stagger>
        );
    }

    return <div className={classes}>{children}</div>;
}
