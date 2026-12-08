import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type PillItem = {
    label: string;
    /** With an href the pill is a link, without one it is a plain pill / button. */
    href?: string;
    icon?: LucideIcon;
};

type PillListProps = {
    items: PillItem[];
    variant: 'outline' | 'secondary';
    /** Called with the pill's label when a pill without an href is tapped. */
    onSelect?: (label: string) => void;
    className?: string;
};

/** Wrapping row of pills. Outline pills act as buttons, secondary pills as links. */
export function PillList({ items, variant, onSelect, className }: PillListProps) {
    return (
        <ul className={cn('flex flex-wrap gap-2', className)}>
            {items.map((item) => {
                const Icon = item.icon;
                return (
                    <li key={item.label}>
                        {variant === 'outline' ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => onSelect?.(item.label)}
                                className="rounded-full shadow-none"
                            >
                                {Icon && <Icon className="text-primary size-3.5" />}
                                {item.label}
                            </Button>
                        ) : item.href ? (
                            <Button asChild variant="secondary" size="sm" className="rounded-full">
                                <Link href={item.href}>
                                    {Icon && <Icon className="size-3.5" />}
                                    {item.label}
                                </Link>
                            </Button>
                        ) : (
                            <span className="bg-secondary text-secondary-foreground inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium">
                                {Icon && <Icon className="size-3.5" />}
                                {item.label}
                            </span>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}
