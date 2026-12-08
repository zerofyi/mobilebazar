import { Link, usePage } from '@inertiajs/react';
import { CircleUser, User } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MENU_LINKS, NAV_LINKS } from '@/config/storefront';
import { isActivePath } from '@/lib/active-path';
import { cn } from '@/lib/utils';

import { CartButton } from './cart-button';
import { Logo } from '@/components/storefront/logo';
import { NotificationBell } from './notification-bell';
import { PageContainer } from './page-container';
import { SearchFilterBar } from './search-filter-bar';

type DesktopNavbarProps = {
    cartCount: number;
    hasNotifications: boolean;
    showSearch: boolean;
};

/** Desktop (lg+): logo left | page links centre | search, bell, cart, profile right. */
export function DesktopNavbar({ cartCount, hasNotifications, showSearch }: DesktopNavbarProps) {
    const { url } = usePage();

    return (
        <div className="hidden lg:block">
            <PageContainer className="flex h-[72px] items-center gap-6">
                <Logo className="shrink-0" />

                {/* Centre links */}
                <nav aria-label="Main" className="flex flex-1 items-center justify-center">
                    <ul className="flex items-center gap-5 xl:gap-8">
                        {NAV_LINKS.map(({ label, href }) => {
                            const active = isActivePath(url, href);
                            return (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        aria-current={active ? 'page' : undefined}
                                        className={cn(
                                            'relative block py-2 text-sm font-medium transition-colors',
                                            active
                                                ? 'text-foreground'
                                                : 'text-muted-foreground hover:text-foreground',
                                        )}
                                    >
                                        {label}
                                        <span
                                            aria-hidden
                                            className={cn(
                                                'bg-primary absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full transition-transform duration-300',
                                                active ? 'scale-x-100' : 'scale-x-0',
                                            )}
                                        />
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* Right side */}
                <div className="flex shrink-0 items-center gap-1">
                    {showSearch && <SearchFilterBar compact className="mr-2" />}

                    <NotificationBell hasUnread={hasNotifications} />

                    <CartButton count={cartCount} />

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="rounded-full" aria-label="Account">
                                <CircleUser className="size-6" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuLabel>My account</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link href="/account">
                                    <User />
                                    Profile
                                </Link>
                            </DropdownMenuItem>
                            {MENU_LINKS.map(({ label, href, icon: Icon }) => (
                                <DropdownMenuItem key={href} asChild>
                                    <Link href={href}>
                                        <Icon />
                                        {label}
                                    </Link>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </PageContainer>
        </div>
    );
}