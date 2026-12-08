import type { ReactNode } from 'react';

import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { cn } from '@/lib/utils';

type DetailAccordionItemProps = {
    value: string;
    title: string;
    children: ReactNode;
    className?: string;
    contentClassName?: string;
};

/** One titled accordion section on the product page. */
export function DetailAccordionItem({ value, title, children, className, contentClassName }: DetailAccordionItemProps) {
    return (
        <AccordionItem value={value} className={className}>
            <AccordionTrigger className="text-base font-semibold">{title}</AccordionTrigger>
            <AccordionContent className={contentClassName}>{children}</AccordionContent>
        </AccordionItem>
    );
}

type BulletListProps = {
    items: string[];
    className?: string;
};

/** Disc list used for accordion bodies (highlights, what's in the box). */
export function BulletList({ items, className }: BulletListProps) {
    return (
        <ul className={cn('text-muted-foreground list-disc space-y-1 pl-5 text-sm', className)}>
            {items.map((item) => (
                <li key={item}>{item}</li>
            ))}
        </ul>
    );
}
