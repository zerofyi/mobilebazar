import { Eye, EyeOff } from 'lucide-react';
import { useState, type ComponentProps, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import { FormField } from './form-field';

type PasswordFieldProps = Omit<ComponentProps<typeof Input>, 'id' | 'type'> & {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    labelAction?: ReactNode;
};

export function PasswordField({ id, label, error, hint, labelAction, className, ...props }: PasswordFieldProps) {
    const [visible, setVisible] = useState(false);

    return (
        <FormField id={id} label={label} error={error} hint={hint} labelAction={labelAction}>
            <div className="relative">
                <Input
                    id={id}
                    type={visible ? 'text' : 'password'}
                    aria-invalid={!!error}
                    className={cn('h-11 pr-11 text-base md:text-sm', className)}
                    {...props}
                />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    onClick={() => setVisible((v) => !v)}
                    className="absolute top-1/2 right-1 size-9 -translate-y-1/2 rounded-full"
                >
                    {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
            </div>
        </FormField>
    );
}