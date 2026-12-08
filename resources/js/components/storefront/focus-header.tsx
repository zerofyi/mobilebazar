import { router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { forwardRef, type ComponentProps, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { PageContainer } from './page-container';

type HeaderIconButtonProps = Omit<ComponentProps<typeof Button>, 'ref'>;

/** Round outlined icon button used in focus headers. Works with asChild for links. */
export const HeaderIconButton = forwardRef<HTMLButtonElement, HeaderIconButtonProps>(
    ({ className, asChild, ...props }, ref) => (
        <Button
            ref={ref}
            asChild={asChild}
            type={asChild ? undefined : 'button'}
            variant="outline"
            size="icon"
            className={cn('bg-background size-10 shrink-0 rounded-full shadow-none', className)}
            {...props}
        />
    ),
);
HeaderIconButton.displayName = 'HeaderIconButton';

type FocusHeaderProps = {
    title: string;
    /** Used when there is no browser history to go back to. */
    backHref?: string;
    showBack?: boolean;
    /** Right side buttons. */
    actions?: ReactNode;
    className?: string;
};

/** Slim top bar for focus pages: back | title | actions. */
export function FocusHeader({ title, backHref = '/', showBack = true, actions, className }: FocusHeaderProps) {
    const goBack = () => {
        if (window.history.length > 1) window.history.back();
        else router.visit(backHref);
    };

    return (
        <PageContainer className={cn('grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-2.5', className)}>
            <div className="flex justify-start">
                {showBack && (
                    <HeaderIconButton aria-label="Go back" onClick={goBack}>
                        <ArrowLeft className="size-5" />
                    </HeaderIconButton>
                )}
            </div>

            <h1 className="max-w-[55vw] truncate text-base font-semibold">{title}</h1>

            <div className="flex items-center justify-end gap-2">{actions}</div>
        </PageContainer>
    );
}