import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
    type CarouselApi,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import type { HeroSlide } from '@/types/storefront';

import { AppImage } from './app-image';

type HeroCarouselProps = {
    slides: HeroSlide[];
    /** ms between slides. Set 0 to disable autoplay. */
    autoplay?: number;
    className?: string;
};

/**
 * Slide height: 16:9 on phones, fixed heights from md up
 * (change here, and the same lg/xl heights in trust-panel.tsx).
 */
const SLIDE_HEIGHT = 'aspect-video md:aspect-auto md:h-[300px] lg:h-[360px] xl:h-[420px]';

/** Rounded, infinitely looping carousel. Dots sit in a notch cut into the bottom edge. */
export function HeroCarousel({ slides, autoplay = 5000, className }: HeroCarouselProps) {
    const [api, setApi] = useState<CarouselApi>();
    const [current, setCurrent] = useState(0);
    const paused = useRef(false);

    useEffect(() => {
        if (!api) return;

        const onSelect = () => setCurrent(api.selectedScrollSnap());
        const onDown = () => {
            paused.current = true;
        };
        const onUp = () => {
            paused.current = false;
        };

        onSelect();
        api.on('select', onSelect);
        api.on('pointerDown', onDown);
        api.on('pointerUp', onUp);

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let timer: ReturnType<typeof setInterval> | undefined;

        if (autoplay > 0 && !reduceMotion) {
            timer = setInterval(() => {
                if (!paused.current) api.scrollNext(); // loop: true makes this endless
            }, autoplay);
        }

        return () => {
            if (timer) clearInterval(timer);
            api.off('select', onSelect);
            api.off('pointerDown', onDown);
            api.off('pointerUp', onUp);
        };
    }, [api, autoplay]);

    if (slides.length === 0) return null;

    return (
        <div
            aria-label="Featured offers"
            className={cn('relative min-w-0 overflow-hidden rounded-3xl', className)}
            onMouseEnter={() => {
                paused.current = true;
            }}
            onMouseLeave={() => {
                paused.current = false;
            }}
        >
            <Carousel setApi={setApi} opts={{ loop: true, align: 'start' }}>
                <CarouselContent className="ml-0">
                    {slides.map((slide, i) => (
                        <CarouselItem key={slide.id} className="pl-0">
                            <div
                                className={cn(
                                    'relative isolate flex items-end overflow-hidden bg-neutral-900 text-white lg:items-center',
                                    SLIDE_HEIGHT,
                                )}
                            >
                                <AppImage
                                    src={slide.image}
                                    alt=""
                                    fallback={null}
                                    loading={i === 0 ? 'eager' : 'lazy'}
                                    className="absolute inset-0 -z-10 size-full object-cover"
                                />
                                {/* readability overlay: bottom-up on phones, left-to-right on desktop */}
                                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/30 to-transparent lg:bg-gradient-to-r lg:from-black/75 lg:via-black/40" />

                                <div className="w-full px-5 pb-10 md:px-8 lg:px-10 lg:pb-0">
                                    <div className="max-w-[85%] sm:max-w-md lg:max-w-lg">
                                        {slide.eyebrow && (
                                            <p className="text-[10px] font-medium tracking-[0.2em] text-white/75 uppercase sm:text-xs">
                                                {slide.eyebrow}
                                            </p>
                                        )}
                                        <h3 className="mt-1 text-xl leading-tight font-semibold tracking-tight sm:mt-2 sm:text-3xl lg:text-4xl xl:text-5xl">
                                            {slide.title}
                                        </h3>
                                        {slide.subtitle && (
                                            <p className="mt-1.5 hidden text-sm text-white/80 sm:block lg:mt-3 lg:text-base">
                                                {slide.subtitle}
                                            </p>
                                        )}
                                        <Button
                                            asChild
                                            className="mt-3 h-8 rounded-full bg-white px-4 text-xs text-black hover:bg-white/90 sm:mt-4 sm:h-10 sm:text-sm lg:h-11 lg:px-6"
                                        >
                                            <Link href={slide.href}>
                                                {slide.cta}
                                                <ArrowRight className="size-4" />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>

                {/* Arrows: tablet and desktop */}
                <CarouselPrevious className="left-3 hidden border-white/20 bg-white/15 text-white backdrop-blur hover:bg-white/30 hover:text-white md:inline-flex lg:left-4" />
                <CarouselNext className="right-3 hidden border-white/20 bg-white/15 text-white backdrop-blur hover:bg-white/30 hover:text-white md:inline-flex lg:right-4" />
            </Carousel>

            {/* Dots in a notch (uses the page background so it looks cut out) */}
            <div className="bg-background absolute bottom-0 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-t-2xl px-4 pt-2 pb-1.5">
                {slides.map((slide, i) => (
                    <button
                        key={slide.id}
                        type="button"
                        aria-label={`Go to slide ${i + 1}`}
                        aria-current={i === current}
                        onClick={() => api?.scrollTo(i)}
                        className={cn(
                            'relative h-1.5 rounded-full transition-all duration-300 after:absolute after:-inset-2',
                            i === current ? 'bg-primary w-6' : 'bg-muted-foreground/30 w-1.5',
                        )}
                    />
                ))}
            </div>
        </div>
    );
}