import { router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type PageHeadingProps = {
    title: string;
    description?: string;
    /** Renders the same text as a mobile-only paragraph below the heading. Use when the page shows this text on phones too while the heading itself is desktop-only. */
    mobileDescription?: string;
    /** Hide the heading on phones (the mobile header shows the title instead). */
    desktopOnly?: boolean;
    /** Shows a back button on phones. Where to go if there is no history. */
    backHref?: string;
    /** Right side: buttons, sort, etc. */
    actions?: ReactNode;
    className?: string;
};

export function PageHeading({ title, description, mobileDescription, desktopOnly, backHref, actions, className }: PageHeadingProps) {
    const goBack = () => {
        if (window.history.length > 1) window.history.back();
        else router.visit(backHref ?? '/');
    };

    return (
        <>
            <div className={cn('flex items-start justify-between gap-3', desktopOnly && 'hidden lg:flex', className)}>
                <div className="flex min-w-0 items-start gap-2">
                    {backHref && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={goBack}
                            aria-label="Go back"
                            className="-ml-2 shrink-0 rounded-full lg:hidden"
                        >
                            <ArrowLeft className="size-5" />
                        </Button>
                    )}
                    <div className="min-w-0">
                        <h1 className="text-xl leading-tight font-semibold tracking-tight md:text-3xl">{title}</h1>
                        {description && <p className="text-muted-foreground mt-1 text-sm">{description}</p>}
                    </div>
                </div>
                {actions && <div className="shrink-0">{actions}</div>}
            </div>
            {mobileDescription && <p className="text-muted-foreground text-sm lg:hidden">{mobileDescription}</p>}
        </>
    );
}