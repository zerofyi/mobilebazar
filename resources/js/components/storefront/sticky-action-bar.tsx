import { useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/lib/utils';

type StickyActionBarProps = {
    children: ReactNode;
    className?: string;
};

const noopSubscribe = () => () => {};

/**
 * Fixed bottom bar for phones (buy / checkout). Hidden from lg up.
 *
 * It is rendered on <body>, outside the page. That keeps it pinned to the
 * screen while the page fades and slides in (a moving parent would otherwise
 * drag a fixed child along with it).
 */
export function StickyActionBar({ children, className }: StickyActionBarProps) {
    const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);

    if (!isClient) return null;

    return createPortal(
        <div
            className={cn(
                'bg-background/95 fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur lg:hidden',
                className,
            )}
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
            <div className="flex items-center gap-3 px-4 py-3">{children}</div>
        </div>,
        document.body,
    );
}