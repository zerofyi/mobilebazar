import type { StoreDetail } from '@/types/stores';

import { HorizontalScroller } from './horizontal-scroller';
import { SectionHeader } from './section-header';
import { StoreMiniCard } from './store-mini-card';

type StoreRailProps = {
    title?: string;
    href?: string;
    stores: StoreDetail[];
};

/** Titled, swipeable row of store cards. */
export function StoreRail({ title = 'Our stores', href = '/stores', stores }: StoreRailProps) {
    if (stores.length === 0) return null;

    return (
        <section aria-label={title}>
            <SectionHeader title={title} href={href} />
            <HorizontalScroller>
                {stores.map((store) => (
                    <StoreMiniCard
                        key={store.id}
                        store={store}
                        className="w-[72%] max-w-72 min-w-60 shrink-0 md:w-72"
                    />
                ))}
            </HorizontalScroller>
        </section>
    );
}