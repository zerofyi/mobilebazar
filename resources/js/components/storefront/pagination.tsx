import { router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { MouseEvent } from 'react';

import {
    Pagination as UIPagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
} from '@/components/ui/pagination';
import type { Paginated } from '@/types/storefront';

type PaginationProps = {
    paginator: Pick<
        Paginated<unknown>,
        'current_page' | 'last_page' | 'links' | 'prev_page_url' | 'next_page_url'
    >;
    className?: string;
};

/** Works with Laravel's paginator (use ->withQueryString() so filters survive). */
export function Pagination({ paginator, className }: PaginationProps) {
    const { current_page, last_page, links = [], prev_page_url, next_page_url } =
        paginator;

    if (last_page <= 1) {
        return null;
    }

    // keep only numbered links and "..." from Laravel's links array
    const pages = links.filter((l) => /^\d+$/.test(l.label) || l.label === '...');

    // The main app's PaginationLink renders a plain anchor; intercept the
    // click so paging stays inside the Inertia SPA.
    const visit = (url: string) => (e: MouseEvent) => {
        e.preventDefault();
        router.visit(url, { preserveScroll: true });
    };

    return (
        <UIPagination className={className}>
            <PaginationContent>
                <PaginationItem>
                    {prev_page_url ? (
                        <PaginationLink
                            href={prev_page_url}
                            onClick={visit(prev_page_url)}
                            size="default"
                            className="gap-1 px-2.5 sm:pl-2.5"
                            aria-label="Go to previous page"
                        >
                            <ChevronLeft className="size-4" />
                            <span className="hidden sm:inline">Previous</span>
                        </PaginationLink>
                    ) : (
                        <PaginationLink
                            size="default"
                            aria-disabled="true"
                            className="pointer-events-none gap-1 px-2.5 opacity-50 sm:pl-2.5"
                        >
                            <ChevronLeft className="size-4" />
                            <span className="hidden sm:inline">Previous</span>
                        </PaginationLink>
                    )}
                </PaginationItem>

                {/* Phones: simple "Page x of y" */}
                <PaginationItem className="md:hidden">
                    <span className="text-muted-foreground px-3 text-sm">
                        Page {current_page} of {last_page}
                    </span>
                </PaginationItem>

                {/* Tablet and up: numbers */}
                {pages.map((page, i) =>
                    page.label === '...' || !page.url ? (
                        <PaginationItem key={`gap-${i}`} className="hidden md:list-item">
                            <PaginationEllipsis />
                        </PaginationItem>
                    ) : (
                        <PaginationItem key={page.label} className="hidden md:list-item">
                            <PaginationLink
                                href={page.url}
                                onClick={visit(page.url)}
                                isActive={page.active}
                                aria-current={page.active ? 'page' : undefined}
                            >
                                {page.label}
                            </PaginationLink>
                        </PaginationItem>
                    ),
                )}

                <PaginationItem>
                    {next_page_url ? (
                        <PaginationLink
                            href={next_page_url}
                            onClick={visit(next_page_url)}
                            size="default"
                            className="gap-1 px-2.5 sm:pr-2.5"
                            aria-label="Go to next page"
                        >
                            <span className="hidden sm:inline">Next</span>
                            <ChevronRight className="size-4" />
                        </PaginationLink>
                    ) : (
                        <PaginationLink
                            size="default"
                            aria-disabled="true"
                            className="pointer-events-none gap-1 px-2.5 opacity-50 sm:pr-2.5"
                        >
                            <span className="hidden sm:inline">Next</span>
                            <ChevronRight className="size-4" />
                        </PaginationLink>
                    )}
                </PaginationItem>
            </PaginationContent>
        </UIPagination>
    );
}
