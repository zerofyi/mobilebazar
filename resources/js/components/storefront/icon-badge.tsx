import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

const SIZES = {
    /** The 9px circle used in settings rows and link lists. */
    sm: { wrap: 'size-9', icon: 'size-4' },
    /** The 10px circle used in notification rows. */
    md: { wrap: 'size-10', icon: 'size-5' },
    /** The 11px circle used for the store icon on the About page. */
    lg: { wrap: 'size-11', icon: 'size-5' },
} as const;

type IconBadgeProps = {
    icon: LucideIcon;
    size?: 'sm' | 'md' | 'lg';
    tone?: 'muted' | 'primary';
    className?: string;
};

/** A lucide icon in a circle: the motif repeated across settings, support and store pages. */
export function IconBadge({ icon: Icon, size = 'sm', tone = 'muted', className }: IconBadgeProps) {
    return (
        <span
            className={cn(
                'flex shrink-0 items-center justify-center rounded-full',
                SIZES[size].wrap,
                tone === 'primary' ? 'bg-primary/10 text-primary' : 'bg-muted',
                className,
            )}
        >
            <Icon className={SIZES[size].icon} />
        </span>
    );
}
