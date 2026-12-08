import { Link } from '@inertiajs/react';

import AppLogoIcon from '@/components/app-logo-icon';
import { STORE_NAME } from '@/config/storefront';
import { cn } from '@/lib/utils';

type LogoProps = {
    className?: string;
    showText?: boolean;
    /** 'lg' is used in the phone header. */
    size?: 'md' | 'lg';
};

/** Round logo + store name (storefront header, menu, footer). */
export function Logo({ className, showText = true, size = 'md' }: LogoProps) {
    return (
        <Link href="/" aria-label={STORE_NAME} className={cn('flex items-center gap-2.5', className)}>
            <LogoMark className={size === 'lg' ? 'size-11 sm:size-12' : 'size-9 sm:size-10'} />
            {showText && (
                <span
                    className={cn(
                        'font-extrabold tracking-tight whitespace-nowrap',
                        size === 'lg' ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl',
                    )}
                >
                    {STORE_NAME}
                </span>
            )}
        </Link>
    );
}

type LogoMarkProps = {
    /** Give it the size, e.g. "size-10". It is always a circle. */
    className?: string;
};

/** Just the round logo mark, using the app's own icon. */
export function LogoMark({ className }: LogoMarkProps) {
    return (
        <span
            className={cn(
                'inline-block shrink-0 rounded-full bg-black text-white ring-1 ring-black/10 dark:ring-white/15',
                className,
            )}
        >
            <AppLogoIcon className="block size-full" />
        </span>
    );
}
