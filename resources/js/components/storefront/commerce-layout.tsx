import type { ReactNode } from 'react';

type CommerceLayoutProps = {
    children: ReactNode;
    /** Right column (summary, actions). Sticky on desktop. */
    sidebar: ReactNode;
};

/** Two-column commerce grid: content + 24rem sidebar, sticky on desktop. */
export function CommerceLayout({ children, sidebar }: CommerceLayoutProps) {
    return (
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-8">
            <div className="flex flex-col gap-4">{children}</div>
            <div className="flex flex-col gap-4 lg:sticky lg:top-24">{sidebar}</div>
        </div>
    );
}
