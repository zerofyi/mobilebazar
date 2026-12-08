import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type PageContainerProps = {
    children: ReactNode;
    className?: string;
};

/**
 * Single source of truth for page width and side padding.
 * Change the padding here and it updates the header, nav, footer and pages.
 */
export function PageContainer({ children, className }: PageContainerProps) {
    return (
        <div className={cn('mx-auto w-full max-w-[1440px] px-4 md:px-6 lg:px-8', className)}>
            {children}
        </div>
    );
}