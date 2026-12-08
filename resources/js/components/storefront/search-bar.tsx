import { router, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { Search } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { EXTRAS_ENDPOINTS } from '@/config/extras';
import { useSearchSuggestions, type SuggestionItem } from '@/hooks/use-search-suggestions';
import { splitUrl } from '@/lib/filters';
import { addRecentSearch } from '@/lib/recent-searches';
import { cn } from '@/lib/utils';

import { SuggestionList } from './search-suggestions';

type SearchBarProps = {
    className?: string;
    placeholder?: string;
    /** Where the search goes. Adjust to your route / wayfinder helper. */
    action?: string;
    defaultValue?: string;
    /** Smaller height, used in the desktop navbar. */
    compact?: boolean;
    /**
     * Phones: tapping the box opens the full search page (recent searches,
     * suggestions) instead of showing the dropdown.
     */
    openPageOnFocus?: boolean;
    /** Position / size of the dropdown. Has sensible defaults. */
    panelClassName?: string;
};

export function SearchBar({
    className,
    placeholder = 'Search phones, watches, neckbands...',
    action = EXTRAS_ENDPOINTS.search,
    defaultValue = '',
    compact = false,
    openPageOnFocus = false,
    panelClassName,
}: SearchBarProps) {
    const { url } = usePage();
    const listId = useId();
    const formRef = useRef<HTMLFormElement>(null);

    // On a results page the box shows the current search.
    const [query, setQuery] = useState(
        defaultValue || new URLSearchParams(splitUrl(url).search).get('q') || '',
    );
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);

    const dropdown = !openPageOnFocus;
    const items = useSearchSuggestions(query, dropdown && open);
    const showPanel = dropdown && open && items.length > 0;

    // close when you click anywhere else
    useEffect(() => {
        if (!open) return;
        const onPointerDown = (e: PointerEvent) => {
            if (!formRef.current?.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [open]);

    const run = (term: string) => {
        const value = term.trim();
        if (!value) return;
        addRecentSearch(value);
        setQuery(value);
        setOpen(false);
        setActive(-1);
        router.get(action, { q: value });
    };

    const pick = (item: SuggestionItem) => {
        if (item.kind === 'product') {
            setOpen(false);
            router.visit(item.product.href);
        } else {
            run(item.kind === 'term' ? item.term : item.query);
        }
    };

    /** Runs for both the Enter key and the magnifying-glass button. */
    const submit = (e: FormEvent) => {
        e.preventDefault();
        const term = query.trim();

        if (!term) {
            // nothing typed: phones open the search page, others just focus the box
            if (openPageOnFocus) router.visit(EXTRAS_ENDPOINTS.search);
            else formRef.current?.querySelector('input')?.focus();
            return;
        }

        run(term);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (!dropdown) return;

        if (e.key === 'Escape') {
            setOpen(false);
            setActive(-1);
            return;
        }

        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            if (items.length === 0) return;
            e.preventDefault();
            setOpen(true);
            setActive((prev) =>
                e.key === 'ArrowDown' ? (prev + 1) % items.length : prev <= 0 ? items.length - 1 : prev - 1,
            );
            return;
        }

        if (e.key === 'Enter' && showPanel && active >= 0 && items[active]) {
            e.preventDefault();
            pick(items[active]);
        }
    };

    return (
        <form ref={formRef} onSubmit={submit} role="search" className={cn('relative', className)}>
            <Input
                type="search"
                inputMode={openPageOnFocus ? 'none' : 'search'}
                enterKeyHint="search"
                autoComplete="off"
                readOnly={openPageOnFocus}
                value={query}
                onFocus={() => (openPageOnFocus ? router.visit(EXTRAS_ENDPOINTS.search) : setOpen(true))}
                onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(-1);
                    setOpen(true);
                }}
                onKeyDown={onKeyDown}
                placeholder={placeholder}
                aria-label="Search products"
                role={dropdown ? 'combobox' : undefined}
                aria-expanded={dropdown ? showPanel : undefined}
                aria-controls={dropdown ? listId : undefined}
                aria-autocomplete={dropdown ? 'list' : undefined}
                aria-activedescendant={showPanel && active >= 0 ? `${listId}-${active}` : undefined}
                // text-base on mobile prevents iOS zoom on focus.
                // The browser's own "x" is hidden so it never sits under our button.
                className={cn(
                    'bg-muted rounded-full border-transparent pl-4 shadow-none [&::-webkit-search-cancel-button]:appearance-none',
                    compact ? 'h-10 pr-11 text-sm' : 'h-12 pr-14 text-base md:text-sm',
                )}
            />

            <Button
                type="submit"
                size="icon"
                aria-label="Search"
                className={cn(
                    'absolute top-1/2 -translate-y-1/2 rounded-full shadow-none',
                    compact ? 'right-1 size-8' : 'right-1.5 size-9',
                )}
            >
                <Search className={compact ? 'size-4' : 'size-[18px]'} />
            </Button>

            <AnimatePresence>
                {showPanel && (
                    <motion.div
                        key="panel"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.15 }}
                        className={cn(
                            'bg-popover text-popover-foreground absolute top-full z-50 mt-2 max-h-[70svh] overflow-y-auto rounded-2xl border shadow-xl',
                            panelClassName ??
                                (compact ? 'right-0 w-[min(28rem,calc(100vw-2rem))]' : 'right-0 left-0'),
                        )}
                    >
                        <SuggestionList listId={listId} items={items} activeIndex={active} onPick={pick} />
                    </motion.div>
                )}
            </AnimatePresence>
        </form>
    );
}