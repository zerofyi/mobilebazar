import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel';
import { EASE_OUT } from '@/lib/motion';
import { hasSharedElement, takeSharedElement, type SharedBox } from '@/lib/shared-element';
import { cn } from '@/lib/utils';

import { AppImage } from './app-image';

type ProductGalleryProps = {
    images: string[];
    alt: string;
    className?: string;
    /** Shape of the big image. Default is square. Stores use 'aspect-video'. */
    aspectClassName?: string;
    /**
     * Product id. When the visitor came from this product's card, the card's
     * photo flies into the gallery (shared-element transition).
     */
    sharedId?: string | number;
};

type Flight = { src: string; from: SharedBox; to: SharedBox };

/**
 * The page slides in while it fades, so a measurement taken during that
 * animation is off by the slide distance. This returns that distance.
 */
const pageSlideOffset = (el: HTMLElement): number => {
    const wrapper = el.closest<HTMLElement>('[data-page-transition]');
    if (!wrapper) return 0;
    try {
        return new DOMMatrixReadOnly(getComputedStyle(wrapper).transform).m42;
    } catch {
        return 0;
    }
};

/** Big rounded image card (swipeable) with a thumbnail row underneath. */
export function ProductGallery({
    images,
    alt,
    className,
    aspectClassName = 'aspect-square',
    sharedId,
}: ProductGalleryProps) {
    const reduceMotion = useReducedMotion();
    const cardRef = useRef<HTMLDivElement>(null);
    const started = useRef(false);

    const [api, setApi] = useState<CarouselApi>();
    const [current, setCurrent] = useState(0);
    // the real image waits (invisible) until the flying copy has landed
    const [hideCard, setHideCard] = useState(() => sharedId != null && hasSharedElement(sharedId));
    const [flight, setFlight] = useState<Flight | null>(null);

    useEffect(() => {
        if (!api) return;
        const onSelect = () => setCurrent(api.selectedScrollSnap());
        onSelect();
        api.on('select', onSelect);
        return () => {
            api.off('select', onSelect);
        };
    }, [api]);

    // Start the flight once, when the page opens
    useEffect(() => {
        if (started.current || sharedId == null) return;
        started.current = true;

        const captured = takeSharedElement(sharedId);
        if (!captured || !captured.src || reduceMotion) {
            setHideCard(false);
            return;
        }

        // wait a frame so the page has finished resetting its scroll position
        const frame = requestAnimationFrame(() => {
            const el = cardRef.current;
            if (!el) {
                setHideCard(false);
                return;
            }
            const rect = el.getBoundingClientRect();
            setFlight({
                src: captured.src!,
                from: captured.box,
                to: { left: rect.left, top: rect.top - pageSlideOffset(el), width: rect.width, height: rect.height },
            });
        });

        return () => cancelAnimationFrame(frame);
    }, [sharedId, reduceMotion]);

    const land = () => {
        setFlight(null);
        setHideCard(false);
    };

    // Safety net: never leave the real image hidden (e.g. if the tab was in the background)
    useEffect(() => {
        if (!flight) return;
        const timer = setTimeout(land, 1500);
        return () => clearTimeout(timer);
    }, [flight]);

    const list = images.length ? images : [''];

    return (
        <div className={className}>
            <div
                ref={cardRef}
                className={cn('bg-muted relative overflow-hidden rounded-3xl', hideCard && 'opacity-0')}
            >
                <Carousel setApi={setApi} opts={{ loop: false }}>
                    <CarouselContent className="ml-0">
                        {list.map((src, i) => (
                            <CarouselItem key={`${src}-${i}`} className="pl-0">
                                <div className={cn('flex items-center justify-center', aspectClassName)}>
                                    <AppImage
                                        src={src}
                                        alt={`${alt} - image ${i + 1}`}
                                        loading={i === 0 ? 'eager' : 'lazy'}
                                        className="size-full object-cover"
                                    />
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </Carousel>

                {list.length > 1 && (
                    <span className="absolute right-3 bottom-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                        {current + 1} / {list.length}
                    </span>
                )}
            </div>

            {list.length > 1 && (
                <ul className="mt-3 flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {list.map((src, i) => (
                        <li key={`${src}-${i}`} className="shrink-0">
                            <button
                                type="button"
                                aria-label={`Show image ${i + 1}`}
                                aria-current={i === current}
                                onClick={() => api?.scrollTo(i)}
                                className={cn(
                                    'bg-muted size-[68px] overflow-hidden rounded-2xl border-2 transition sm:size-20',
                                    i === current ? 'border-primary' : 'border-transparent opacity-80 hover:opacity-100',
                                )}
                            >
                                <AppImage src={src} alt="" className="size-full object-cover" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {/* The photo flying from the product card into the gallery */}
            {flight &&
                createPortal(
                    <motion.div
                        aria-hidden
                        className="bg-muted pointer-events-none fixed z-[90] overflow-hidden"
                        initial={{
                            left: flight.from.left,
                            top: flight.from.top,
                            width: flight.from.width,
                            height: flight.from.height,
                            borderRadius: 16,
                        }}
                        animate={{
                            left: flight.to.left,
                            top: flight.to.top,
                            width: flight.to.width,
                            height: flight.to.height,
                            borderRadius: 24,
                        }}
                        transition={{ duration: 0.38, ease: EASE_OUT }}
                        onAnimationComplete={land}
                    >
                        <img src={flight.src} alt="" draggable={false} className="size-full object-cover" />
                    </motion.div>,
                    document.body,
                )}
        </div>
    );
}