import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

type SplitActionsProps = {
    /** Solid button (renders as a link). */
    primary: ReactNode;
    /** Outline button (renders as a link). */
    secondary: ReactNode;
};

/** Two side-by-side actions: outline + solid. */
export function SplitActions({ primary, secondary }: SplitActionsProps) {
    return (
        <div className="grid w-full grid-cols-2 gap-3">
            <Button asChild variant="outline" className="h-12 rounded-full">
                {secondary}
            </Button>
            <Button asChild className="h-12 rounded-full">
                {primary}
            </Button>
        </div>
    );
}
