import { router, usePage } from '@inertiajs/react';
import { ArrowUpDown } from 'lucide-react';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SORT_OPTIONS } from '@/config/storefront';
import { splitUrl } from '@/lib/filters';
import { cn } from '@/lib/utils';

type SortSelectProps = { className?: string };

/** Reads and writes the `sort` URL param, keeping every other filter. */
export function SortSelect({ className }: SortSelectProps) {
    const { url } = usePage();
    const { path, search } = splitUrl(url);
    const current = new URLSearchParams(search).get('sort') ?? 'relevance';

    const change = (value: string) => {
        const params = new URLSearchParams(search);
        params.set('sort', value);
        params.delete('page');
        router.get(path, Object.fromEntries(params.entries()), { preserveScroll: true });
    };

    return (
        <Select value={current} onValueChange={change}>
            <SelectTrigger aria-label="Sort products" className={cn('h-10 w-44 rounded-full', className)}>
                <ArrowUpDown className="size-4" />
                <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent align="end">
                {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}