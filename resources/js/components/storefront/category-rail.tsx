import { Link } from '@inertiajs/react';
import { LayoutGrid } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Category } from '@/types/storefront';

import { HorizontalScroller } from './horizontal-scroller';
import { SectionHeader } from './section-header';

type CategoryRailProps = {
    title?: string;
    href?: string;
    categories: Category[];
};

export function CategoryRail({ title = 'Top categories', href, categories }: CategoryRailProps) {
    return (
        <section aria-label={title}>
            <SectionHeader title={title} href={href} />
            <HorizontalScroller className="gap-4 md:gap-6">
                {categories.map((category) => {
                    const Icon = category.icon ?? LayoutGrid;
                    return (
                        <Link
                            key={category.id}
                            href={category.href}
                            className="group flex w-[72px] shrink-0 flex-col items-center gap-2 md:w-24"
                        >
                            <Avatar className="bg-muted ring-border size-[72px] ring-1 transition-transform duration-300 group-hover:scale-105 md:size-24">
                                {category.image && (
                                    <AvatarImage src={category.image} alt="" className="object-cover" />
                                )}
                                <AvatarFallback className="bg-muted text-foreground">
                                    <Icon className="size-7" strokeWidth={1.5} />
                                </AvatarFallback>
                            </Avatar>
                            <span className="text-xs font-medium md:text-sm">{category.name}</span>
                        </Link>
                    );
                })}
            </HorizontalScroller>
        </section>
    );
}