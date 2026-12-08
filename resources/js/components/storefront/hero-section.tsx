import type { HeroSlide } from '@/types/storefront';

import { HeroCarousel } from './hero-carousel';
import { TrustPanel } from './trust-panel';

type HeroSectionProps = { slides: HeroSlide[] };

/**
 * Same side padding as the rest of the page on every screen.
 * Phones: rounded carousel, one-line trust strip underneath.
 * lg+: carousel 80% on the left, trust panel 20% on the right.
 */
export function HeroSection({ slides }: HeroSectionProps) {
    return (
        <section
            aria-label="Highlights"
            className="mx-auto w-full max-w-[1440px] px-4 pt-3 md:px-6 md:pt-4 lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,1fr)] lg:items-start lg:gap-4 lg:px-8 lg:pt-5"
        >
            <HeroCarousel slides={slides} />
            <TrustPanel />
        </section>
    );
}