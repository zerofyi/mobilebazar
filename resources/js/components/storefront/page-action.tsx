import type { LucideIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { HeaderIconButton } from './focus-header';

type PageActionProps = {
    label: string;
    icon: LucideIcon;
    onClick: () => void;
    disabled?: boolean;
    ariaLabel?: string;
    /** 'icon' = round button for the phone top bar; 'button' = labelled button for the desktop heading. */
    mode?: 'icon' | 'button';
    /** Desktop button style. */
    variant?: 'default' | 'outline';
};

/**
 * One page action, rendered twice from the same spec: the round icon
 * button in the phone top bar (FocusLayout actions slot) and the labelled
 * button in the desktop PageHeading actions.
 */
export function PageAction({
    label,
    icon: Icon,
    onClick,
    disabled,
    ariaLabel,
    mode = 'button',
    variant = 'default',
}: PageActionProps) {
    if (mode === 'icon') {
        return (
            <HeaderIconButton aria-label={ariaLabel ?? label} disabled={disabled} onClick={onClick}>
                <Icon className="size-5" />
            </HeaderIconButton>
        );
    }

    return (
        <Button type="button" variant={variant} size="sm" className="rounded-full" disabled={disabled} onClick={onClick}>
            <Icon className="size-4" />
            {label}
        </Button>
    );
}
