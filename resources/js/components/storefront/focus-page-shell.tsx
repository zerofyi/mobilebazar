import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import FocusLayout from '@/layouts/focus-layout';

import { CartIconButton } from './cart-icon-button';

type FocusPageShellProps = {
    title: string;
    backHref?: string;
    cartCount?: number;
    /** Extra phone-header buttons, shown before the cart button. */
    actions?: ReactNode;
    desktopHeader?: 'full' | 'minimal';
    children: ReactNode;
};

/**
 * FocusLayout pre-wired for account/support pages: title, back link and
 * the cart button in the phone top bar. Extra header buttons opt in via
 * the actions prop. Pages with a sticky action bar or other custom layout
 * needs keep using FocusLayout directly.
 */
export function FocusPageShell({
    title,
    backHref,
    cartCount,
    actions,
    desktopHeader,
    children,
}: FocusPageShellProps) {
    const sharedCount = usePage<{ cartCount?: number }>().props.cartCount;
    const count = cartCount ?? sharedCount ?? 0;

    return (
        <FocusLayout
            title={title}
            backHref={backHref}
            cartCount={count}
            desktopHeader={desktopHeader}
            actions={
                <>
                    {actions}
                    <CartIconButton count={count} />
                </>
            }
        >
            {children}
        </FocusLayout>
    );
}
