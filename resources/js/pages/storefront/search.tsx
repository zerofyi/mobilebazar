import { Head, router } from '@inertiajs/react';
import { Clock, Search as SearchIcon, SearchX, TrendingUp, X } from 'lucide-react';
import { useEffect, useId, useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSearchSuggestions, type SuggestionItem } from '@/hooks/use-search-suggestions';
import FocusLayout from '@/layouts/focus-layout';
import {
    addRecentSearch,
    clearRecentSearches,
    getRecentSearches,
    removeRecentSearch,
} from '@/lib/recent-searches';
import { cn } from '@/lib/utils';
import type { Category } from '@/types/storefront';

import { AnimatedItem, AnimatedList } from '@/components/storefront/animated-list';
import { EmptyState } from '@/components/storefront/empty-state';
import { FadeUp } from '@/components/storefront/fade-up';
import { PageHeading } from '@/components/storefront/page-heading';
import { SearchSection } from '@/components/storefront/search-section';
import { SuggestionList } from '@/components/storefront/search-suggestions';

type SearchPageProps = {
    trending?: string[];
    categories?: Category[];
    cartCount?: number;
};

export default function SearchPage({
    trending = [],
    categories = [],
    cartCount = 0,
}: SearchPageProps) {
    const listId = useId();
    const [query, setQuery] = useState('');
    const [recent, setRecent] = useState<string[]>([]);

    const typing = query.trim().length > 0;
    // matching words and products while typing
    const suggestions = useSearchSuggestions(query, typing);

    useEffect(() => setRecent(getRecentSearches()), []);

    // The products page is the listing page for search: it shows the results.
    const search = (term: string) => {
        const value = term.trim();
        if (!value) return;
        addRecentSearch(value);
        router.get('/products', { q: value });
    };

    const pick = (item: SuggestionItem) => {
        if (item.kind === 'product') router.visit(item.product.href);
        else search(item.kind === 'term' ? item.term : item.query);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        search(query);
    };

    const forget = (term: string) => {
        removeRecentSearch(term);
        setRecent(getRecentSearches());
    };

    const forgetAll = () => {
        clearRecentSearches();
        setRecent([]);
    };

    return (
        <FocusLayout title="Search" backHref="/" cartCount={cartCount}>
            <Head title="Search - Mobile Bazar" />

            <div className="mx-auto flex w-full max-w-2xl flex-col gap-7">
                <PageHeading title="Search" desktopOnly />

                {/* Phones. Desktop uses the search box in the navbar. */}
                <form onSubmit={submit} role="search" className="relative lg:hidden">
                    <Input
                        type="search"
                        autoFocus
                        autoComplete="off"
                        enterKeyHint="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search phones, watches, neckbands..."
                        aria-label="Search products"
                        className={cn(
                            'bg-muted h-12 rounded-full border-transparent pl-4 text-base shadow-none [&::-webkit-search-cancel-button]:appearance-none',
                            typing ? 'pr-24' : 'pr-14',
                        )}
                    />

                    {typing && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Clear search"
                            onClick={() => setQuery('')}
                            className="absolute top-1/2 right-12 size-9 -translate-y-1/2 rounded-full"
                        >
                            <X className="size-4" />
                        </Button>
                    )}

                    <Button
                        type="submit"
                        size="icon"
                        aria-label="Search"
                        className="absolute top-1/2 right-1.5 size-9 -translate-y-1/2 rounded-full shadow-none"
                    >
                        <SearchIcon className="size-[18px]" />
                    </Button>
                </form>

                {typing ? (
                    <FadeUp y={6}>
                        <div className="bg-card overflow-hidden rounded-2xl border">
                            <SuggestionList listId={listId} items={suggestions} onPick={pick} />
                        </div>
                    </FadeUp>
                ) : trending.length === 0 && categories.length === 0 ? (
                    <EmptyState
                        icon={SearchX}
                        title="Nothing to browse yet"
                        description="Trending searches and categories will show up here once products are added."
                        action={{ label: 'Browse all products', href: '/products' }}
                    />
                ) : (
                    <>
                        {recent.length > 0 && (
                            <section aria-label="Recent searches">
                                <div className="mb-1 flex items-center justify-between">
                                    <h2 className="text-base font-semibold">Recent searches</h2>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={forgetAll}
                                        className="text-muted-foreground -mr-2 rounded-full"
                                    >
                                        Clear all
                                    </Button>
                                </div>

                                {/* a removed search slides out and the rest move up */}
                                <AnimatedList role="list" className="divide-y">
                                    {recent.map((term) => (
                                        <AnimatedItem key={term} role="listitem" className="flex items-center">
                                            <button
                                                type="button"
                                                onClick={() => search(term)}
                                                className="hover:bg-muted/50 flex min-w-0 flex-1 items-center gap-3 px-1 py-3 text-left text-sm transition-colors"
                                            >
                                                <Clock className="text-muted-foreground size-4 shrink-0" />
                                                <span className="truncate">{term}</span>
                                            </button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Remove ${term}`}
                                                onClick={() => forget(term)}
                                                className="text-muted-foreground size-9 shrink-0 rounded-full"
                                            >
                                                <X className="size-4" />
                                            </Button>
                                        </AnimatedItem>
                                    ))}
                                </AnimatedList>
                            </section>
                        )}

                        <SearchSection
                            title="Trending now"
                            variant="outline"
                            items={trending.map((term) => ({ label: term, icon: TrendingUp }))}
                            onSelect={search}
                        />

                        <SearchSection
                            title="Browse categories"
                            variant="secondary"
                            items={categories.map((category) => ({ label: category.name, href: category.href }))}
                        />
                    </>
                )}
            </div>
        </FocusLayout>
    );
}
