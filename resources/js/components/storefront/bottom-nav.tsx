import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { BOTTOM_NAV } from '@/config/storefront';
import { isActivePath } from '@/lib/active-path';
import { cn } from '@/lib/utils';

/**
 * Inertia remounts this component on every page change, so the previously
 * active tab is remembered here (outside React) to animate from the old tab
 * to the new one instead of just appearing.
 */
let lastIndex: number | null = null;

type BottomNavProps = {
    /** Slide the bar out of view (used by hide-on-scroll). */
    hidden?: boolean;
};

/**
 * Floating rounded tab bar for phones and tablets.
 * The active tab is exactly as wide as its icon + name (no extra space);
 * the other tabs share the rest of the bar equally.
 */
export function BottomNav({ hidden = false }: BottomNavProps) {
    const { url } = usePage();

    const activeIndex = BOTTOM_NAV.findIndex(({ href }) => isActivePath(url, href));

    // What is drawn as active. Starts at the previous tab, then moves to the new one.
    const [visualIndex, setVisualIndex] = useState<number>(lastIndex ?? activeIndex);

    useEffect(() => {
        const t = setTimeout(() => setVisualIndex(activeIndex), 40);
        lastIndex = activeIndex;
        return () => clearTimeout(t);
    }, [activeIndex]);

    return (
        <nav
            aria-label="Primary"
            className={cn(
                'pointer-events-none fixed inset-x-0 bottom-0 z-50 px-4 lg:hidden',
                'transition-[transform,translate,visibility] duration-300 ease-out motion-reduce:transition-none',
                hidden && 'invisible translate-y-full',
            )}
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.75rem)' }}
        >
            <ul className="bg-background/95 pointer-events-auto mx-auto flex max-w-md items-center gap-1 rounded-full border p-1.5 shadow-lg backdrop-blur">
                {BOTTOM_NAV.map(({ label, href, icon: Icon }, i) => {
                    const active = visualIndex === i;

                    return (
                        // active: only as wide as its content. inactive: equal share of the rest.
                        <li key={label} className={cn('flex min-w-0', active ? 'flex-none' : 'flex-1')}>
                            <Link
                                href={href}
                                aria-label={label}
                                aria-current={activeIndex === i ? 'page' : undefined}
                                className={cn(
                                    'flex h-12 items-center justify-center rounded-full transition-colors duration-300 active:scale-95',
                                    active ? 'bg-primary/10 text-primary' : 'text-muted-foreground w-full',
                                )}
                            >
                                <span
                                    className={cn(
                                        'flex size-10 shrink-0 items-center justify-center rounded-full transition-colors duration-300',
                                        active && 'bg-primary text-primary-foreground',
                                    )}
                                >
                                    <Icon strokeWidth={active ? 2.2 : 1.8} className="size-5" />
                                </span>

                                {/*
                                  The name slides open from 0 to its real width. The padding
                                  is inside the clipped box, so a closed tab has no leftover space.
                                */}
                                <span
                                    className={cn(
                                        'grid transition-[grid-template-columns] duration-300 ease-out motion-reduce:transition-none',
                                        active ? 'grid-cols-[1fr]' : 'grid-cols-[0fr]',
                                    )}
                                >
                                    <span className="min-w-0 overflow-hidden">
                                        <span
                                            className={cn(
                                                'block pr-3 pl-2 text-sm font-semibold whitespace-nowrap transition-opacity duration-300',
                                                active ? 'opacity-100' : 'opacity-0',
                                            )}
                                        >
                                            {label}
                                        </span>
                                    </span>
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}