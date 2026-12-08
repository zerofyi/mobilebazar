import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { AppImage } from './app-image';

type PromoBannerProps = {
    /** Small pill at the top, e.g. "Limited time" */
    eyebrow?: string;
    /** Small line above the big text, e.g. "Deals up to" */
    title: string;
    /** The big text, e.g. "60% OFF" */
    highlight: string;
    description?: string;
    cta?: string;
    href: string;
    /** Full background image */
    image?: string | null;
    /** Tilted product photo on the right (tablet and up) */
    productImage?: string | null;
};

export function PromoBanner({
    eyebrow,
    title,
    highlight,
    description,
    cta = 'Shop deals',
    href,
    image,
    productImage,
}: PromoBannerProps) {
    return (
        <section className="group bg-primary text-primary-foreground relative isolate overflow-hidden rounded-3xl">
            {/* Background photo + brand colour wash */}
            <AppImage
                src={image}
                alt=""
                fallback={null}
                loading="lazy"
                className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="from-primary via-primary/85 to-primary/40 absolute inset-0 -z-10 bg-gradient-to-r" />

            {/* Decorative glows */}
            <div className="bg-background/15 absolute -top-20 -right-16 -z-10 size-72 rounded-full blur-3xl" />
            <div className="bg-background/10 absolute -bottom-24 left-1/3 -z-10 size-64 rounded-full blur-3xl" />

            <div className="flex min-h-52 items-center justify-between gap-6 p-5 md:min-h-72 md:p-10 lg:px-14">
                <div className="max-w-[75%] md:max-w-lg">
                    {eyebrow && (
                        <span className="bg-background/15 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-medium tracking-widest uppercase backdrop-blur">
                            <span className="relative flex size-2">
                                <span className="bg-background absolute inline-flex size-full animate-ping rounded-full opacity-75" />
                                <span className="bg-background relative inline-flex size-2 rounded-full" />
                            </span>
                            {eyebrow}
                        </span>
                    )}

                    <p className="mt-4 text-sm font-medium opacity-90 md:text-xl">{title}</p>
                    <p className="text-5xl leading-none font-extrabold tracking-tight md:text-7xl">
                        {highlight}
                    </p>

                    {description && (
                        <p className="mt-3 max-w-xs text-xs opacity-85 md:max-w-sm md:text-base">
                            {description}
                        </p>
                    )}

                    <Button
                        asChild
                        variant="secondary"
                        className="text-foreground mt-5 h-10 rounded-full px-6 shadow-lg md:h-12 md:px-8"
                    >
                        {/* after:absolute makes the whole banner clickable */}
                        <Link href={href} className="after:absolute after:inset-0">
                            {cta}
                            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </Button>
                </div>

                {/* Tilted product photo */}
                <div className="relative hidden shrink-0 md:block">
                    <div className="bg-background/15 absolute inset-0 rotate-6 rounded-3xl" />
                    <AppImage
                        src={productImage}
                        alt=""
                        fallback={null}
                        loading="lazy"
                        className="relative size-52 -rotate-3 rounded-3xl object-cover shadow-2xl ring-4 ring-white/25 transition-transform duration-500 group-hover:rotate-0 group-hover:scale-105 lg:size-64"
                    />
                </div>
            </div>
        </section>
    );
}