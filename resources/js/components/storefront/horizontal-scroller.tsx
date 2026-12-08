import type { ReactNode } from 'react';

import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type HorizontalScrollerProps = {
    children: ReactNode;
    className?: string;
    /**
     * Adds breathing room above and below the row (without changing the
     * layout around it) so a card's lift and shadow are not clipped.
     */
    roomy?: boolean;
};

/**
 * Edge-to-edge swipeable row. Use inside PageContainer: on mobile the row
 * bleeds to the screen edges (matches the container's px-4); from md up it
 * stays inside the container.
 */
export function HorizontalScroller({ children, className, roomy = false }: HorizontalScrollerProps) {
    return (
        <ScrollArea className={cn('-mx-4 w-[calc(100%+2rem)] md:mx-0 md:w-full', roomy && '-my-2')}>
            <div className={cn('flex gap-3 px-4 pb-3 md:gap-4 md:px-0', roomy && 'pt-2 pb-5', className)}>{children}</div>
            <ScrollBar orientation="horizontal" className="hidden md:flex" />
        </ScrollArea>
    );
}