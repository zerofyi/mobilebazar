import type { ReactNode } from 'react';

import { Card } from '@/components/ui/card';

type PanelProps = {
    /** Omit the title when the content brings its own heading (OrderItemsList). */
    title?: string;
    children: ReactNode;
};

/** Titled card section. */
export function Panel({ title, children }: PanelProps) {
    return (
        <Card className="gap-4 rounded-2xl p-4 shadow-none md:p-5">
            {title && <h2 className="text-base font-semibold">{title}</h2>}
            {children}
        </Card>
    );
}
