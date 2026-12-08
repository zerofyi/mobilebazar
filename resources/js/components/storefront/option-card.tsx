import { motion } from 'motion/react';
import { createContext, useContext, useId, type ReactNode } from 'react';

import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';

/** Each group gets its own id, so highlights never jump between groups. */
const GroupContext = createContext('');

type OptionCardGroupProps = {
    value: string;
    onValueChange: (value: string) => void;
    children: ReactNode;
    className?: string;
    'aria-label'?: string;
};

/** A group of selectable cards (radio buttons that look like cards). */
export function OptionCardGroup({ value, onValueChange, children, className, ...rest }: OptionCardGroupProps) {
    const groupId = useId();

    return (
        <GroupContext.Provider value={groupId}>
            <RadioGroup value={value} onValueChange={onValueChange} className={cn('grid gap-2.5', className)} {...rest}>
                {children}
            </RadioGroup>
        </GroupContext.Provider>
    );
}

type OptionCardProps = {
    value: string;
    selected: boolean;
    children: ReactNode;
    className?: string;
};

export function OptionCard({ value, selected, children, className }: OptionCardProps) {
    const id = useId();
    const groupId = useContext(GroupContext);

    return (
        <Label
            htmlFor={id}
            className={cn(
                'relative flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 leading-normal font-normal transition-colors',
                selected ? 'border-transparent' : 'hover:bg-muted/50',
                className,
            )}
        >
            {/* The highlight: it exists only on the selected card, so it slides from the old one */}
            {selected && (
                <motion.span
                    layoutId={`option-${groupId}`}
                    aria-hidden
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    style={{ borderRadius: 16 }}
                    className="border-primary bg-primary/5 pointer-events-none absolute -inset-px border-2"
                />
            )}

            <RadioGroupItem id={id} value={value} className="relative mt-1" />
            <div className="relative min-w-0 flex-1">{children}</div>
        </Label>
    );
}