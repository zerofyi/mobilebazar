import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import ShowToast from '@/components/special/show-toast';
import { useHideOnScroll } from '@/hooks/use-hide-on-scroll';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import { BottomNav } from '@/components/storefront/bottom-nav';
import { MotionProvider } from '@/components/storefront/motion-provider';
import { PageContainer } from '@/components/storefront/page-container';
import { PageTransition } from '@/components/storefront/page-transition';
import { SiteFooter } from '@/components/storefront/site-footer';
import { SiteHeader } from '@/components/storefront/site-header';

type StorefrontLayoutProps = {
    children: ReactNode;
    cartCount?: number;
    showSearch?: boolean;
    /**
     * false (default): children are placed inside PageContainer.
     * true: children render edge to edge (wrap the rest in <PageContainer> yourself).
     */
    fullWidth?: boolean;
    /**
     * Hide the phone tab bar. Use on pages that show their own sticky action
     * bar so the two never stack.
     */
    hideBottomNav?: boolean;
    /**
     * Phones: the header and the tab bar slide away when scrolling down and
     * come back when scrolling up. Desktop is not affected.
     */
    hideOnScroll?: boolean;
};

/** Shared shell for every hub page (home, categories, stores, account). */
export default function StorefrontLayout({
    children,
    cartCount,
    showSearch = true,
    fullWidth = false,
    hideBottomNav = false,
    hideOnScroll = false,
}: StorefrontLayoutProps) {
    // Pages may pass cartCount explicitly; otherwise use the shared prop
    // the server sends with every storefront page.
    const sharedCount = usePage<{ cartCount?: number }>().props.cartCount;
    const count = cartCount ?? sharedCount ?? 0;
    const isDesktop = useMediaQuery('(min-width: 1024px)');
    const barsHidden = useHideOnScroll({ enabled: hideOnScroll && !isDesktop });

    return (
        <MotionProvider>
            <div
                className={cn(
                    'bg-background text-foreground min-h-svh lg:pb-8',
                    // floating tab bar needs a little more room than a flat one
                    hideBottomNav ? 'pb-28' : 'pb-32',
                )}
            >
                <SiteHeader cartCount={count} showSearch={showSearch} hidden={barsHidden} />
                <main>
                    <PageTransition>
                        {fullWidth ? children : <PageContainer className="pt-3 pb-6 md:pt-5">{children}</PageContainer>}
                    </PageTransition>
                </main>
                <SiteFooter />
                {!hideBottomNav && <BottomNav hidden={barsHidden} />}
                <ShowToast />
            </div>
        </MotionProvider>
    );
}