import { router } from '@inertiajs/react';
import { useCallback, useState } from 'react';

import { ACCOUNT_ENDPOINTS } from '@/config/account';

export type Preferences = {
    orderUpdates: boolean;
    offers: boolean;
    priceDrops: boolean;
};

export const DEFAULT_PREFERENCES: Preferences = {
    orderUpdates: true,
    offers: true,
    priceDrops: false,
};

/** The names your Laravel controller receives. */
const FIELD: Record<keyof Preferences, string> = {
    orderUpdates: 'order_updates',
    offers: 'offers',
    priceDrops: 'price_drops',
};

/**
 * Notification switches, stored on the server (PATCH /account/settings)
 * and seeded from the page props.
 */
export function usePreferences(initial?: Partial<Preferences>) {
    const [prefs, setPrefs] = useState<Preferences>({ ...DEFAULT_PREFERENCES, ...initial });

    const update = useCallback(
        (key: keyof Preferences, value: boolean) => {
            setPrefs((current) => ({ ...current, [key]: value }));

            router.patch(
                ACCOUNT_ENDPOINTS.settings,
                { [FIELD[key]]: value },
                { preserveScroll: true, preserveState: true },
            );
        },
        [],
    );

    return { prefs, update };
}
