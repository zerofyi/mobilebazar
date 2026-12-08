import { BadgeCheck, RotateCcw, ShieldCheck, Smartphone, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

type TrustItem = { icon: LucideIcon; title: string; description: string };

const DEFAULT_ITEMS: TrustItem[] = [
    {
        icon: BadgeCheck,
        title: '100% Genuine',
        description: 'Verified, quality-checked products.',
    },
    {
        icon: ShieldCheck,
        title: 'Brand Warranty',
        description: 'Official warranty on new devices.',
    },
    {
        icon: Smartphone,
        title: 'Certified Used',
        description: 'Tested, battery checked, IMEI verified.',
    },
    {
        icon: RotateCcw,
        title: '7-Day Replacement',
        description: 'Easy replacement if anything is wrong.',
    },
];

type TrustPanelProps = {
    items?: TrustItem[];
    className?: string;
};

/**
 * Below lg: ONE swipeable row of single-line chips under the carousel
 * (it bleeds to the screen edges, the first chip lines up with the carousel).
 * lg+: a column beside the carousel (20%), items split by divider lines.
 * Keep the lg/xl heights equal to the carousel's (see hero-carousel.tsx).
 */
export function TrustPanel({ items = DEFAULT_ITEMS, className }: TrustPanelProps) {
    return (
        <div className={cn('pt-3 lg:pt-0', className)}>
            <ul
                className={cn(
                    // phones and tablets: one horizontal row, scrollbar hidden
                    '-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:-mx-6 md:px-6 [&::-webkit-scrollbar]:hidden',
                    // desktop: vertical column with dividers
                    'lg:bg-card lg:mx-0 lg:h-[360px] lg:flex-col lg:gap-0 lg:divide-y lg:overflow-hidden lg:rounded-3xl lg:border lg:p-0 xl:h-[420px]',
                )}
            >
                {items.map(({ icon: Icon, title, description }) => (
                    <li
                        key={title}
                        className="bg-muted flex shrink-0 items-center gap-2 rounded-full py-2 pr-4 pl-2 lg:flex-1 lg:gap-3 lg:rounded-none lg:bg-transparent lg:p-3 xl:p-5"
                    >
                        <span className="bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-full lg:size-9 xl:size-11">
                            <Icon className="size-4 lg:size-[18px] xl:size-5" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs font-medium whitespace-nowrap lg:text-sm lg:font-semibold lg:whitespace-normal">
                                {title}
                            </p>
                            <p className="text-muted-foreground mt-1 hidden text-[11px] leading-snug lg:line-clamp-3 xl:line-clamp-none xl:text-xs">
                                {description}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}