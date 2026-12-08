import { Link } from '@inertiajs/react';
import { ChevronRight, type LucideIcon } from 'lucide-react';

import { Card } from '@/components/ui/card';

import { StaggerItem } from './stagger';

export type LinkListItem = {
    label: string;
    href: string;
    icon: LucideIcon;
    description?: string;
    /** Small count pill, e.g. unread notifications. */
    badge?: number | string | null;
};

type LinkListProps = {
    title?: string;
    items: LinkListItem[];
};

/** Settings-style list of links. */
export function LinkList({ title, items }: LinkListProps) {
    return (
        <section>
            {title && (
                <StaggerItem>
                    <h2 className="text-muted-foreground mb-2 px-1 text-xs font-semibold tracking-wider uppercase">
                        {title}
                    </h2>
                </StaggerItem>
            )}
            <Card className="gap-0 divide-y overflow-hidden rounded-2xl py-0 shadow-none">
                {items.map(({ label, href, icon: Icon, description, badge }) => (
                    <StaggerItem key={href}>
                        <Link
                            href={href}
                            className="hover:bg-muted/60 active:bg-muted flex items-center gap-3 px-4 py-3.5 transition-colors"
                        >
                            <span className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-full">
                                <Icon className="size-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-sm font-medium">{label}</span>
                                {description && (
                                    <span className="text-muted-foreground block truncate text-xs">{description}</span>
                                )}
                            </span>
                            {badge != null && badge !== 0 && (
                                <span className="bg-primary text-primary-foreground flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold">
                                    {badge}
                                </span>
                            )}
                            <ChevronRight className="text-muted-foreground size-4 shrink-0" />
                        </Link>
                    </StaggerItem>
                ))}
            </Card>
        </section>
    );
}