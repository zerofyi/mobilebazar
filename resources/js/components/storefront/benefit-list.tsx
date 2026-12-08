import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

export type Benefit = { icon: LucideIcon; title: string; text?: string };

type BenefitListProps = {
    items: Benefit[];
    className?: string;
};

export function BenefitList({ items, className }: BenefitListProps) {
    return (
        <ul className={cn('divide-y rounded-2xl border', className)}>
            {items.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-center gap-3 p-3.5">
                    <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-full">
                        <Icon className="size-4" />
                    </span>
                    <div className="min-w-0">
                        <p className="text-sm font-medium">{title}</p>
                        {text && <p className="text-muted-foreground text-xs">{text}</p>}
                    </div>
                </li>
            ))}
        </ul>
    );
}