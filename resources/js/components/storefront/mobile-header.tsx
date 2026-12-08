import { CartButton } from './cart-button';
import { Logo } from '@/components/storefront/logo';
import { MenuSheet } from './menu-sheet';
import { NotificationBell } from './notification-bell';
import { PageContainer } from './page-container';
import { SearchFilterBar } from './search-filter-bar';

type MobileHeaderProps = {
    cartCount: number;
    hasNotifications: boolean;
    showSearch: boolean;
};

/** Phones and tablets: hamburger | logo (centre) | actions, then search + filter. */
export function MobileHeader({ cartCount, hasNotifications, showSearch }: MobileHeaderProps) {
    return (
        <div className="lg:hidden">
            <PageContainer className="grid grid-cols-[1fr_auto_1fr] items-center pt-4 pb-3">
                <div className="flex justify-start">
                    <MenuSheet large />
                </div>

                <Logo size="lg" />

                <div className="flex items-center justify-end gap-1">
                    <NotificationBell large hasUnread={hasNotifications} className="hidden sm:inline-flex" />
                    <CartButton large count={cartCount} />
                </div>
            </PageContainer>

            {showSearch && (
                <PageContainer className="pb-4">
                    <SearchFilterBar openSearchPage className="mx-auto max-w-2xl" />
                </PageContainer>
            )}
        </div>
    );
}