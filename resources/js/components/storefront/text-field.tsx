import type { ComponentProps, ReactNode } from 'react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import { FormField } from './form-field';

type TextFieldProps = Omit<ComponentProps<typeof Input>, 'id'> & {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    labelAction?: ReactNode;
};

export function TextField({ id, label, error, hint, labelAction, className, ...props }: TextFieldProps) {
    return (
        <FormField id={id} label={label} error={error} hint={hint} labelAction={labelAction}>
            <Input
                id={id}
                aria-invalid={!!error}
                // text-base on mobile prevents iOS zoom on focus
                className={cn('h-11 text-base md:text-sm', className)}
                {...props}
            />
        </FormField>
    );
}