import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

type SectionHeaderProps = {
    title: string;
    href?: string;
    actionLabel?: string;
    /** Small line under the title. */
    subtitle?: ReactNode;
};

export function SectionHeader({ title, href, actionLabel = 'See all', subtitle }: SectionHeaderProps) {
    return (
        <div className="mb-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
                <h2 className="text-lg font-semibold tracking-tight md:text-xl">{title}</h2>
                {subtitle && <p className="text-muted-foreground mt-0.5 text-sm">{subtitle}</p>}
            </div>
            {href && (
                <Button asChild variant="ghost" size="sm" className="text-muted-foreground -mr-2 shrink-0">
                    <Link href={href}>
                        {actionLabel}
                        <ChevronRight className="size-4" />
                    </Link>
                </Button>
            )}
        </div>
    );
}