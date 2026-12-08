import type { ReactNode } from 'react';

type StoreDetailBlockProps = {
    title: string;
    children: ReactNode;
};

/** A titled block on the store page: About, Services, Opening hours... */
export function StoreDetailBlock({ title, children }: StoreDetailBlockProps) {
    return (
        <section className="flex flex-col gap-3">
            <h3 className="text-base font-semibold">{title}</h3>
            {children}
        </section>
    );
}
