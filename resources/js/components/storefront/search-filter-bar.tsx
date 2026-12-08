import { cn } from '@/lib/utils';

import { FilterSheet } from './filter-sheet';
import { SearchBar } from './search-bar';

type SearchFilterBarProps = {
    className?: string;
    /** Small version for the desktop navbar. */
    compact?: boolean;
    /** Phones: tapping the search box opens the full search page. */
    openSearchPage?: boolean;
};

/** Search input with the filter button beside it. Reuse on listing pages too. */
export function SearchFilterBar({ className, compact = false, openSearchPage = false }: SearchFilterBarProps) {
    return (
        <div className={cn('flex items-center gap-2', className)}>
            <SearchBar
                compact={compact}
                openPageOnFocus={openSearchPage}
                className={compact ? 'w-40 xl:w-64' : 'flex-1'}
            />
            {/* h-12 matches the taller search box */}
            <FilterSheet compact={compact} className={compact ? undefined : 'h-12'} />
        </div>
    );
}