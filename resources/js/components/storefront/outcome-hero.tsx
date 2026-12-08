import type { ReactNode } from 'react';

import { FadeUp } from './fade-up';

type OutcomeHeroProps = {
    /** Success check, failure mark, … */
    mark: ReactNode;
    title: ReactNode;
    description: ReactNode;
    /** The order/amount summary card. */
    summary: ReactNode;
    /** The action buttons. */
    actions: ReactNode;
};

/** Centred outcome page: mark, heading, summary card, actions. One max-w, one delay scale. */
export function OutcomeHero({ mark, title, description, summary, actions }: OutcomeHeroProps) {
    return (
        <div className="mx-auto flex max-w-xl flex-col items-center gap-6 py-4 text-center md:py-10">
            {/* z-10 keeps the mark (and confetti) above the cards that fade in below it */}
            <div className="relative z-10">{mark}</div>

            <FadeUp delay={0.45}>
                <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h2>
                <p className="text-muted-foreground mt-2 text-sm">{description}</p>
            </FadeUp>

            <FadeUp delay={0.55} className="w-full">
                {summary}
            </FadeUp>

            <FadeUp delay={0.65} className="w-full">
                {actions}
            </FadeUp>
        </div>
    );
}
