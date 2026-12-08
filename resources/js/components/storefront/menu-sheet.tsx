import { Link, usePage } from '@inertiajs/react';
import { ChevronRight, Menu, type LucideIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { MENU_LINKS, NAV_LINKS } from '@/config/storefront';
import { isActivePath } from '@/lib/active-path';
import { cn } from '@/lib/utils';

import { Logo } from '@/components/storefront/logo';

type MenuItemProps = {
    href: string;
    label: string;
    icon?: LucideIcon;
    active?: boolean;
};

function MenuItem({ href, label, icon: Icon, active = false }: MenuItemProps) {
    return (
        <SheetClose asChild>
            <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors',
                    active ? 'bg-primary/10 text-primary' : 'hover:bg-muted',
                )}
            >
                {Icon && <Icon className={cn('size-5', active ? 'text-primary' : 'text-muted-foreground')} />}
                <span className="flex-1">{label}</span>
                <ChevronRight className="text-muted-foreground size-4" />
            </Link>
        </SheetClose>
    );
}

type MenuSheetProps = {
    /** Bigger button, used in the phone header. */
    large?: boolean;
};

/** Hamburger button + slide-in menu from the left. */
export function MenuSheet({ large = false }: MenuSheetProps) {
    const { url } = usePage();

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className={cn('rounded-full', large && 'size-11')}
                    aria-label="Open menu"
                >
                    <Menu className={large ? 'size-6' : 'size-5'} />
                </Button>
            </SheetTrigger>

            <SheetContent side="left" className="w-[85%] max-w-sm gap-0 p-0">
                <SheetHeader className="border-b p-4 text-left">
                    <SheetTitle>
                        <Logo />
                    </SheetTitle>
                    <SheetDescription className="sr-only">Browse pages and manage your account</SheetDescription>
                </SheetHeader>

                <nav aria-label="Menu" className="flex-1 overflow-y-auto p-2">
                    <p className="text-muted-foreground px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wider uppercase">
                        Menu
                    </p>
                    {NAV_LINKS.map((link) => (
                        <MenuItem key={link.href} {...link} active={isActivePath(url, link.href)} />
                    ))}

                    <Separator className="my-3" />

                    <p className="text-muted-foreground px-3 pb-1 text-[11px] font-semibold tracking-wider uppercase">
                        Your account
                    </p>
                    {MENU_LINKS.map((link) => (
                        <MenuItem key={link.href} {...link} active={isActivePath(url, link.href)} />
                    ))}
                </nav>
            </SheetContent>
        </Sheet>
    );
}