import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type SettingsSectionProps = {
    title: string;
    children: ReactNode;
    className?: string;
};

/** A titled card that holds one or more settings rows. */
export function SettingsSection({ title, children, className }: SettingsSectionProps) {
    return (
        <section className={className}>
            <h2 className="text-muted-foreground mb-2 px-1 text-xs font-semibold tracking-wider uppercase">{title}</h2>
            <Card className="gap-0 divide-y overflow-hidden rounded-2xl py-0 shadow-none">{children}</Card>
        </section>
    );
}

type SettingRowProps = {
    icon: LucideIcon;
    title: string;
    description?: string;
    /** The id of the switch / input, so tapping the title toggles it. */
    htmlFor?: string;
    /** The control on the right: a Switch, a Button... */
    children: ReactNode;
};

export function SettingRow({ icon: Icon, title, description, htmlFor, children }: SettingRowProps) {
    return (
        <div className="flex items-center gap-3 px-4 py-3.5">
            <span className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-full">
                <Icon className="size-4" />
            </span>

            <div className="min-w-0 flex-1">
                {htmlFor ? (
                    <Label htmlFor={htmlFor} className="text-sm leading-snug font-medium">
                        {title}
                    </Label>
                ) : (
                    <p className="text-sm leading-snug font-medium">{title}</p>
                )}
                {description && <p className={cn('text-muted-foreground text-xs')}>{description}</p>}
            </div>

            <div className="shrink-0">{children}</div>
        </div>
    );
}