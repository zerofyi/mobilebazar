import { Link } from '@inertiajs/react';

import { cn } from '@/lib/utils';
import type { Brand } from '@/types/storefront';

import { AppImage } from './app-image';

type BrandCardProps = {
    brand: Brand;
    className?: string;
};

/** Brand logo + name tile. Used in the home rail and the brands page. */
export function BrandCard({ brand, className }: BrandCardProps) {
    return (
        <Link
            href={brand.href}
            className={cn(
                'group bg-card flex flex-col items-center gap-3 rounded-2xl border p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md',
                className,
            )}
        >
            {/* Logos sit on white so dark logos stay visible in dark mode */}
            <span className="ring-border flex size-14 items-center justify-center rounded-full bg-white ring-1 transition-transform duration-300 group-hover:scale-105 md:size-16">
                <AppImage
                    src={brand.logo}
                    alt=""
                    loading="lazy"
                    className="size-7 object-contain md:size-8"
                    fallback={
                        <span className="text-base font-bold text-neutral-700 md:text-lg">
                            {brand.name.slice(0, 2).toUpperCase()}
                        </span>
                    }
                />
            </span>
            <span className="text-center text-xs font-medium md:text-sm">{brand.name}</span>
        </Link>
    );
}