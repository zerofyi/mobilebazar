import { Head, Link, router } from '@inertiajs/react';
import { LogOut } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { ACCOUNT_ENDPOINTS, ACCOUNT_SECTIONS, QUICK_LINKS } from '@/config/account';
import { ENDPOINTS } from '@/config/storefront';
import StorefrontLayout from '@/layouts/storefront-layout';
import type { Shopper } from '@/types/storefront';

import { ConfirmDialog } from '@/components/storefront/confirm-dialog';
import { LinkList } from '@/components/storefront/link-list';
import { PageHeading } from '@/components/storefront/page-heading';
import { ProfileCard } from '@/components/storefront/profile-card';
import { Stagger, StaggerItem } from '@/components/storefront/stagger';

type AccountPageProps = {
    /** The signed-in shopper (shared prop). Null only for guests. */
    shopper?: Shopper | null;
    unreadNotifications?: number;
    cartCount?: number;
};

export default function AccountPage({
    shopper: user = null,
    unreadNotifications = 0,
    cartCount = 0,
}: AccountPageProps) {
    const [signOutOpen, setSignOutOpen] = useState(false);

    const sections = ACCOUNT_SECTIONS.filter((s) => user || s.guestVisible).map((section) => ({
        ...section,
        items: section.items.map((item) =>
            item.href === ACCOUNT_ENDPOINTS.notifications && unreadNotifications > 0
                ? { ...item, badge: unreadNotifications }
                : item,
        ),
    }));

    return (
        <StorefrontLayout cartCount={cartCount} showSearch={false}>
            <Head title="My account - Mobile Bazar" />

            <div className="flex flex-col gap-5 pt-1">
                <PageHeading title="My account" desktopOnly />

                {/* The profile, tiles and rows rise in one after another (kept quick) */}
                <Stagger
                    gap={0.04}
                    className="flex flex-col gap-5 lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start lg:gap-8"
                >
                    {/* Left: profile + quick tiles */}
                    <div className="flex flex-col gap-4 lg:sticky lg:top-24">
                        <StaggerItem>
                            <ProfileCard user={user} />
                        </StaggerItem>

                        {user && (
                            <div className="grid grid-cols-3 gap-2">
                                {QUICK_LINKS.map(({ label, href, icon: Icon }) => (
                                    <StaggerItem key={href} className="h-full">
                                        <Link
                                            href={href}
                                            className="bg-card hover:bg-muted/60 flex h-full flex-col items-center gap-2 rounded-2xl border py-4 text-xs font-medium transition-colors"
                                        >
                                            <Icon className="text-primary size-5" />
                                            {label}
                                        </Link>
                                    </StaggerItem>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right: lists */}
                    <div className="flex flex-col gap-5">
                        {sections.map((section) => (
                            <LinkList key={section.title} title={section.title} items={section.items} />
                        ))}

                        {user && (
                            <StaggerItem>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setSignOutOpen(true)}
                                    className="text-destructive hover:text-destructive h-12 w-full rounded-full"
                                >
                                    <LogOut className="size-4" />
                                    Sign out
                                </Button>
                            </StaggerItem>
                        )}
                    </div>
                </Stagger>
            </div>

            <ConfirmDialog
                open={signOutOpen}
                onOpenChange={setSignOutOpen}
                title="Sign out?"
                description="You will need to log in again to see your orders and wishlist."
                confirmLabel="Sign out"
                cancelLabel="Stay signed in"
                onConfirm={() => router.post(ENDPOINTS.logout)}
            />
        </StorefrontLayout>
    );
}