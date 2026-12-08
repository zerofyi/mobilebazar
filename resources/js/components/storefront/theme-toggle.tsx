import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useAppearance, type Appearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

const OPTIONS: { value: Appearance; label: string; icon: LucideIcon }[] = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
];

type ThemeToggleProps = { className?: string };

/** Light / Dark / System switch, built with shadcn's ToggleGroup. */
export function ThemeToggle({ className }: ThemeToggleProps) {
    const { appearance, updateAppearance } = useAppearance();

    return (
        <ToggleGroup
            type="single"
            variant="outline"
            value={appearance}
            // tapping the selected option again would unselect it, so ignore that
            onValueChange={(value) => {
                if (value) updateAppearance(value as Appearance);
            }}
            aria-label="Theme"
            className={cn('w-full', className)}
        >
            {OPTIONS.map(({ value, label, icon: Icon }) => (
                <ToggleGroupItem
                    key={value}
                    value={value}
                    aria-label={`${label} theme`}
                    className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-11 flex-1 gap-2"
                >
                    <Icon className="size-4" />
                    {label}
                </ToggleGroupItem>
            ))}
        </ToggleGroup>
    );
}