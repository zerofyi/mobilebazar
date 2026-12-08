import type { ReactNode } from 'react';

import { AnimatedNumber } from './animated-number';
import { StickyActionBar } from './sticky-action-bar';

type StickyTotalBarProps = {
    total: number;
    /** The checkout / place-order button. */
    action: ReactNode;
};

/** Phones: sticky bottom bar with the total and one action. */
export function StickyTotalBar({ total, action }: StickyTotalBarProps) {
    return (
        <StickyActionBar>
            <div className="shrink-0">
                <p className="text-muted-foreground text-xs">Total</p>
                <p className="text-lg leading-tight font-semibold">
                    <AnimatedNumber value={total} />
                </p>
            </div>
            <div className="flex-1">{action}</div>
        </StickyActionBar>
    );
}
