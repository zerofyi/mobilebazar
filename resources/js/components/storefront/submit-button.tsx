import { Loader2 } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type SubmitButtonProps = {
    /** True while the form is submitting; disables the button and shows a spinner. */
    processing?: boolean;
    children: ReactNode;
    variant?: ComponentProps<typeof Button>['variant'];
    size?: ComponentProps<typeof Button>['size'];
    /** Defaults to "submit". Use "button" for non-form actions (e.g. opening a sheet). */
    type?: 'submit' | 'button';
    onClick?: () => void;
    disabled?: boolean;
    className?: string;
};

/** Full-width pill submit button shared by the storefront pages. */
export function SubmitButton({
    processing = false,
    children,
    variant,
    size,
    type = 'submit',
    onClick,
    disabled,
    className,
}: SubmitButtonProps) {
    return (
        <Button
            type={type}
            disabled={processing || disabled}
            onClick={onClick}
            variant={variant}
            size={size}
            className={cn('h-12 w-full rounded-full text-base', className)}
        >
            {processing && <Loader2 className="size-4 animate-spin" />}
            {children}
        </Button>
    );
}
