const format = (iso: string, options: Intl.DateTimeFormatOptions): string =>
    new Intl.DateTimeFormat('en-IN', options).format(new Date(iso));

/** "3 Nov 2026" */
export const formatDate = (iso: string): string =>
    format(iso, { day: 'numeric', month: 'short', year: 'numeric' });

/** "3 Nov, 10:05 am" */
export const formatDateTime = (iso: string): string =>
    format(iso, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** "5 min ago", "3 hr ago", "2 days ago", then a plain date. */
export const timeAgo = (iso: string, now: Date = new Date()): string => {
    const seconds = Math.round((now.getTime() - new Date(iso).getTime()) / 1000);
    if (seconds < 60) return 'Just now';

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hr ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`;

    return formatDate(iso);
};