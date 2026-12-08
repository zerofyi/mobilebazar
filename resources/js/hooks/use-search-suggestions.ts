import { useEffect, useState } from 'react';

import { EXTRAS_ENDPOINTS } from '@/config/extras';
import { getRecentSearches } from '@/lib/recent-searches';
import type { Product } from '@/types/storefront';

export type SuggestionItem =
    | { kind: 'term'; term: string; source: 'match' | 'recent' | 'trending' }
    | { kind: 'product'; product: Product }
    | { kind: 'all'; query: string };

type Results = { terms: string[]; products: Product[] };

const MAX_TERMS = 4;
const MAX_PRODUCTS = 4;
const MAX_WHEN_EMPTY = 5;

/**
 * What to show under a search box:
 *  - nothing typed: recent searches
 *  - typing: server suggestions (matching words + products), then
 *    "see all results"
 *
 * `enabled` should be true only while the list is on screen, so no requests
 * are made for a closed dropdown.
 */
export function useSearchSuggestions(rawQuery: string, enabled = true): SuggestionItem[] {
    const query = rawQuery.trim();
    const [remote, setRemote] = useState<Results | null>(null);
    const [recent, setRecent] = useState<string[]>([]);

    // read recent searches each time the list opens
    useEffect(() => {
        if (enabled) setRecent(getRecentSearches());
    }, [enabled]);

    // ask the server (waits 200 ms after the last key press)
    useEffect(() => {
        if (!enabled || query.length < 2) {
            setRemote(null);
            return;
        }

        const controller = new AbortController();

        const timer = setTimeout(async () => {
            try {
                const response = await fetch(`${EXTRAS_ENDPOINTS.suggest}?q=${encodeURIComponent(query)}`, {
                    signal: controller.signal,
                    headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                });
                if (!response.ok) throw new Error('Bad response');

                const json = (await response.json()) as Partial<Results>;
                setRemote({ terms: json.terms ?? [], products: json.products ?? [] });
            } catch (error) {
                if ((error as Error).name !== 'AbortError') setRemote({ terms: [], products: [] });
            }
        }, 200);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query, enabled]);

    if (!query) {
        return recent.slice(0, MAX_WHEN_EMPTY).map((term): SuggestionItem => ({ kind: 'term', term, source: 'recent' }));
    }

    return [
        ...(remote?.terms ?? []).slice(0, MAX_TERMS).map((term): SuggestionItem => ({ kind: 'term', term, source: 'match' })),
        ...(remote?.products ?? []).slice(0, MAX_PRODUCTS).map((product): SuggestionItem => ({ kind: 'product', product })),
        { kind: 'all', query },
    ];
}
