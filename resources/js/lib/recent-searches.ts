const KEY = 'mb_recent_searches';
const MAX = 8;

const read = (): string[] => {
    if (typeof window === 'undefined') return [];
    try {
        const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
        return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string') : [];
    } catch {
        return [];
    }
};

const write = (list: string[]) => {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(KEY, JSON.stringify(list));
    } catch {
        /* storage full or blocked: recent searches are just a convenience */
    }
};

export const getRecentSearches = (): string[] => read();

export const addRecentSearch = (term: string): void => {
    const value = term.trim();
    if (!value) return;
    write([value, ...read().filter((s) => s.toLowerCase() !== value.toLowerCase())].slice(0, MAX));
};

export const removeRecentSearch = (term: string): void => write(read().filter((s) => s !== term));

export const clearRecentSearches = (): void => write([]);