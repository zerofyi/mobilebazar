import type { StoreHours } from '@/types/stores';

const toMinutes = (time: string): number => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + (m || 0);
};

export const isOpenNow = (opensAt: string, closesAt: string, now: Date = new Date()): boolean => {
    const current = now.getHours() * 60 + now.getMinutes();
    const open = toMinutes(opensAt);
    const close = toMinutes(closesAt);
    return close > open ? current >= open && current < close : current >= open || current < close;
};

/** "21:30" -> "9:30 PM" */
export const formatTime = (time: string | null | undefined): string => {
    if (!time) return '';
    const [h, m] = time.split(':').map(Number);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour = h % 12 || 12;
    return m ? `${hour}:${String(m).padStart(2, '0')} ${suffix}` : `${hour} ${suffix}`;
};

/** "Monday" */
export const weekdayName = (now: Date = new Date()): string =>
    new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(now);

type HoursSource = { opensAt: string | null; closesAt: string | null; hours?: StoreHours[] };

/** Today's opening hours, or null when the store is closed all day. */
export const todayHours = (
    store: HoursSource,
    now: Date = new Date(),
): { opens: string; closes: string } | null => {
    if (!store.hours?.length) {
        return store.opensAt && store.closesAt ? { opens: store.opensAt, closes: store.closesAt } : null;
    }

    const row = store.hours.find((h) => h.day.toLowerCase() === weekdayName(now).toLowerCase());
    return row && row.opens && row.closes ? { opens: row.opens, closes: row.closes } : null;
};

/** { open: true, text: "Open · closes 9 PM" } */
export const storeStatus = (store: HoursSource, now: Date = new Date()): { open: boolean; text: string } => {
    const today = todayHours(store, now);
    // No published hours: say nothing rather than guessing open/closed.
    if (!today && !store.hours?.length && !store.opensAt) return { open: true, text: '' };
    if (!today) return { open: false, text: 'Closed today' };

    if (isOpenNow(today.opens, today.closes, now)) {
        return { open: true, text: `Open · closes ${formatTime(today.closes)}` };
    }

    const current = now.getHours() * 60 + now.getMinutes();
    return {
        open: false,
        text: current < toMinutes(today.opens) ? `Closed · opens ${formatTime(today.opens)}` : 'Closed for today',
    };
};