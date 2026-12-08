import type { ReactNode } from 'react';

type SectionHeadingProps = {
    title: string;
    children: ReactNode;
    ariaLabel?: string;
};

/** A section with a large heading: "Talk to us", "Why Mobile Bazar"... */
export function SectionHeading({ title, children, ariaLabel }: SectionHeadingProps) {
    return (
        <section aria-label={ariaLabel} className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
            {children}
        </section>
    );
}
