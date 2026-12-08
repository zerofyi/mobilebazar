import { Link } from '@inertiajs/react';
import { Fragment } from 'react';

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { cn } from '@/lib/utils';

export type Crumb = { label: string; href?: string };

type BreadcrumbsProps = {
    items: Crumb[];
    className?: string;
};

/** Desktop only. On phones the page uses a back button instead. */
export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
    return (
        <Breadcrumb className={cn('hidden lg:block', className)}>
            <BreadcrumbList>
                {items.map((item, i) => {
                    const last = i === items.length - 1;
                    return (
                        <Fragment key={`${item.label}-${i}`}>
                            <BreadcrumbItem>
                                {last || !item.href ? (
                                    <BreadcrumbPage className="line-clamp-1 max-w-64">{item.label}</BreadcrumbPage>
                                ) : (
                                    <BreadcrumbLink asChild>
                                        <Link href={item.href}>{item.label}</Link>
                                    </BreadcrumbLink>
                                )}
                            </BreadcrumbItem>
                            {!last && <BreadcrumbSeparator />}
                        </Fragment>
                    );
                })}
            </BreadcrumbList>
        </Breadcrumb>
    );
}