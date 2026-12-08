import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';

import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type FormFieldProps = {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    /** Small link/button at the right of the label, e.g. "Forgot?" */
    labelAction?: ReactNode;
    children: ReactNode;
    className?: string;
};

/** Label + input slot + hint/error text. */
export function FormField({ id, label, error, hint, labelAction, children, className }: FormFieldProps) {
    return (
        <div className={cn('grid gap-1.5', className)}>
            <div className="flex items-center justify-between gap-2">
                <Label htmlFor={id}>{label}</Label>
                {labelAction}
            </div>
            {children}
            {hint && !error && <p className="text-muted-foreground text-xs">{hint}</p>}

            <AnimatePresence initial={false}>
                {error && (
                    <motion.p
                        key="error"
                        role="alert"
                        initial={{ opacity: 0, height: 0, y: -4 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18 }}
                        className="text-destructive overflow-hidden text-xs"
                    >
                        {error}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    );
}