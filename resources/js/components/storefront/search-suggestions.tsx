import { ArrowRight, Clock, Search, TrendingUp } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';

import type { SuggestionItem } from '@/hooks/use-search-suggestions';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';

import { AppImage } from './app-image';

const HEADINGS: Record<string, string> = {
    match: 'Suggestions',
    recent: 'Recent searches',
    trending: 'Trending now',
    product: 'Products',
};

const groupOf = (item: SuggestionItem): string => (item.kind === 'term' ? item.source : item.kind);

type RowProps = {
    id: string;
    active: boolean;
    onPick: () => void;
    children: ReactNode;
};

function Row({ id, active, onPick, children }: RowProps) {
    return (
        <button
            type="button"
            role="option"
            id={id}
            aria-selected={active}
            tabIndex={-1}
            // keeps the focus in the search box while you click
            onMouseDown={(e) => e.preventDefault()}
            onClick={onPick}
            className={cn(
                'flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors',
                active ? 'bg-muted' : 'hover:bg-muted/60',
            )}
        >
            {children}
        </button>
    );
}

type SuggestionListProps = {
    items: SuggestionItem[];
    onPick: (item: SuggestionItem) => void;
    /** Used to link each option to the search box (for screen readers and the keyboard). */
    listId: string;
    /** Highlighted row while using the arrow keys. -1 = none. */
    activeIndex?: number;
    className?: string;
};

/** The list under a search box: words, products and "see all results". */
export function SuggestionList({ items, onPick, listId, activeIndex = -1, className }: SuggestionListProps) {
    return (
        <div role="listbox" id={listId} aria-label="Search suggestions" className={cn('py-2', className)}>
            {items.map((item, i) => {
                const group = groupOf(item);
                const heading = i === 0 || groupOf(items[i - 1]) !== group ? HEADINGS[group] : undefined;
                const rowId = `${listId}-${i}`;
                const active = i === activeIndex;

                return (
                    <Fragment key={item.kind === 'term' ? `t-${item.source}-${item.term}` : item.kind === 'product' ? `p-${item.product.id}` : 'all'}>
                        {heading && (
                            <p
                                aria-hidden
                                className="text-muted-foreground px-4 pt-2 pb-1 text-[11px] font-semibold tracking-wider uppercase"
                            >
                                {heading}
                            </p>
                        )}

                        {item.kind === 'term' && (
                            <Row id={rowId} active={active} onPick={() => onPick(item)}>
                                {item.source === 'recent' ? (
                                    <Clock className="text-muted-foreground size-4 shrink-0" />
                                ) : item.source === 'trending' ? (
                                    <TrendingUp className="text-primary size-4 shrink-0" />
                                ) : (
                                    <Search className="text-muted-foreground size-4 shrink-0" />
                                )}
                                <span className="truncate">{item.term}</span>
                            </Row>
                        )}

                        {item.kind === 'product' && (
                            <Row id={rowId} active={active} onPick={() => onPick(item)}>
                                <span className="bg-muted size-11 shrink-0 overflow-hidden rounded-lg">
                                    <AppImage src={item.product.image} alt="" className="size-full object-cover" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="line-clamp-1 font-medium">{item.product.name}</span>
                                    {item.product.brand && (
                                        <span className="text-muted-foreground block text-xs">{item.product.brand}</span>
                                    )}
                                </span>
                                <span className="shrink-0 text-sm font-semibold">{formatPrice(item.product.price)}</span>
                            </Row>
                        )}

                        {item.kind === 'all' && (
                            <Row id={rowId} active={active} onPick={() => onPick(item)}>
                                <Search className="text-primary size-4 shrink-0" />
                                <span className="text-primary min-w-0 flex-1 truncate font-medium">
                                    See all results for &ldquo;{item.query}&rdquo;
                                </span>
                                <ArrowRight className="text-primary size-4 shrink-0" />
                            </Row>
                        )}
                    </Fragment>
                );
            })}
        </div>
    );
}