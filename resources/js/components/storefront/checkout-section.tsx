import type { ReactNode } from 'react';

import { Card } from '@/components/ui/card';

type CheckoutSectionProps = {
    step: number;
    title: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
};

export function CheckoutSection({ step, title, description, action, children }: CheckoutSectionProps) {
    return (
        <section aria-label={title}>
            <Card className="gap-4 rounded-2xl p-4 shadow-none md:p-5">
                <header className="flex items-center gap-3">
                    <span className="bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                        {step}
                    </span>
                    <div className="min-w-0 flex-1">
                        <h2 className="leading-tight font-semibold">{title}</h2>
                        {description && <p className="text-muted-foreground text-xs">{description}</p>}
                    </div>
                    {action}
                </header>
                {children}
            </Card>
        </section>
    );
}