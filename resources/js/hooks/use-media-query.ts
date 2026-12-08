import { useEffect, useState } from 'react';

/** useMediaQuery('(min-width: 768px)') -> true on md and up. */
export function useMediaQuery(query: string): boolean {
    const [matches, setMatches] = useState(false);

    useEffect(() => {
        const mql = window.matchMedia(query);
        const update = () => setMatches(mql.matches);

        update();
        mql.addEventListener('change', update);
        return () => mql.removeEventListener('change', update);
    }, [query]);

    return matches;
}

/** Phones and small tablets (below the md breakpoint). */
export function useIsMobile(): boolean {
    return useMediaQuery('(max-width: 767px)');
}