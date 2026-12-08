import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { PackageOpen } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { SPRING_POP } from '@/lib/motion';
import { cn } from '@/lib/utils';

import { FadeUp } from './fade-up';

type EmptyStateProps = {
    title: string;
    description?: string;
    icon?: LucideIcon;
    /** Link action, or an in-page action (e.g. opening a sheet) — pass one of the two. */
    action?: { label: string; href?: string; onAction?: () => void };
    className?: string;
};

export function EmptyState({ title, description, icon: Icon = PackageOpen, action, className }: EmptyStateProps) {
    return (
        <div className={cn('flex flex-col items-center px-6 py-16 text-center', className)}>
            <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={SPRING_POP}
                className="bg-muted text-muted-foreground flex size-20 items-center justify-center rounded-full"
            >
                <Icon className="size-9" strokeWidth={1.4} />
            </motion.span>

            <FadeUp delay={0.08} y={8} className="flex flex-col items-center">
                <h2 className="mt-5 text-lg font-semibold">{title}</h2>
                {description && <p className="text-muted-foreground mt-1 max-w-xs text-sm">{description}</p>}
                {action &&
                    (action.onAction ? (
                        <Button type="button" className="mt-6 rounded-full px-6" onClick={action.onAction}>
                            {action.label}
                        </Button>
                    ) : (
                        <Button asChild className="mt-6 rounded-full px-6">
                            <Link href={action.href ?? '#'}>{action.label}</Link>
                        </Button>
                    ))}
            </FadeUp>
        </div>
    );
}