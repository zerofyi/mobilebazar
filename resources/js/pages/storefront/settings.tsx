import { Head } from '@inertiajs/react';
import { Package, Palette, Tag, Trash2, TrendingDown } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { ACCOUNT_SECTIONS, APP_VERSION } from '@/config/account';
import { STORE_NAME } from '@/config/storefront';
import { usePreferences, type Preferences } from '@/hooks/use-preferences';
import { clearRecentSearches, getRecentSearches } from '@/lib/recent-searches';
import { toast } from 'sonner';
import type { Shopper } from '@/types/storefront';

import { FocusPageShell } from '@/components/storefront/focus-page-shell';
import { LinkList } from '@/components/storefront/link-list';
import { PageHeading } from '@/components/storefront/page-heading';
import { PreferenceToggleRow } from '@/components/storefront/preference-toggle-row';
import { SettingRow, SettingsSection } from '@/components/storefront/settings-section';
import { ThemeToggle } from '@/components/storefront/theme-toggle';

type SettingsPageProps = {
    /** The signed-in shopper (shared prop). */
    shopper?: Shopper | null;
    /** Saved notification choices from the server. */
    preferences?: Partial<Preferences>;
    cartCount?: number;
};

export default function SettingsPage({ shopper: user = null, preferences, cartCount = 0 }: SettingsPageProps) {
    const { prefs, update } = usePreferences(preferences);
    const [hasRecent, setHasRecent] = useState(false);

    useEffect(() => setHasRecent(getRecentSearches().length > 0), []);

    const clearSearches = () => {
        clearRecentSearches();
        setHasRecent(false);
        toast.success('Recent searches cleared');
    };

    return (
        <FocusPageShell title="Settings" backHref="/account" cartCount={cartCount}>
            <Head title="Settings - Mobile Bazar" />

            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
                <PageHeading title="Settings" description="Make Mobile Bazar work the way you like." desktopOnly />

                <SettingsSection title="Appearance">
                    <SettingRow icon={Palette} title="Theme" description="Light, dark, or match your device">
                        {null}
                    </SettingRow>
                    <div className="p-4">
                        <ThemeToggle />
                    </div>
                </SettingsSection>

                {user && (
                    <SettingsSection title="Notifications">
                        <PreferenceToggleRow
                            icon={Package}
                            title="Order updates"
                            description="When your order ships or arrives"
                            id="pref-orders"
                            checked={prefs.orderUpdates}
                            onChange={(value) => update('orderUpdates', value)}
                        />
                        <PreferenceToggleRow
                            icon={Tag}
                            title="Offers & deals"
                            description="Sales and new arrivals"
                            id="pref-offers"
                            checked={prefs.offers}
                            onChange={(value) => update('offers', value)}
                        />
                        <PreferenceToggleRow
                            icon={TrendingDown}
                            title="Wishlist price drops"
                            description="When something you saved gets cheaper"
                            id="pref-price"
                            checked={prefs.priceDrops}
                            onChange={(value) => update('priceDrops', value)}
                        />
                    </SettingsSection>
                )}

                <SettingsSection title="Privacy">
                    <SettingRow icon={Trash2} title="Recent searches" description="Words you searched for on this device">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={!hasRecent}
                            onClick={clearSearches}
                            className="rounded-full"
                        >
                            Clear
                        </Button>
                    </SettingRow>
                </SettingsSection>

                {ACCOUNT_SECTIONS.filter((s) => user || s.guestVisible).map((section) => (
                    <LinkList key={section.title} title={section.title} items={section.items} />
                ))}

                <p className="text-muted-foreground text-center text-xs">
                    {STORE_NAME} · Version {APP_VERSION}
                </p>
            </div>
        </FocusPageShell>
    );
}
