import { Link } from '@inertiajs/react';
import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

import { FadeUp } from './fade-up';
import { Logo } from '@/components/storefront/logo';

type AuthShellProps = {
    title: string;
    subtitle?: string;
    children: ReactNode;
    /** Below the form: "New here? Create account" */
    footer?: ReactNode;
};

/** Login / register layout. Split screen on desktop, single column on phones. */
export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
    return (
        // these pages are outside the main layouts, so they respect "reduce motion" here
        <MotionConfig reducedMotion="user">
            <div className="bg-background text-foreground min-h-svh lg:grid lg:grid-cols-2">
                {/* Brand panel (desktop) */}
                <div className="relative hidden overflow-hidden bg-neutral-900 lg:block">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
                    <div className="relative flex h-full flex-col justify-end p-12 text-white">
                        <p className="text-3xl leading-tight font-semibold tracking-tight xl:text-4xl">
                            Genuine phones.
                            <br />
                            Trusted stores.
                        </p>
                        <p className="mt-3 max-w-sm text-white/75">
                            New and certified used mobiles, watches and accessories, with warranty and easy replacement.
                        </p>
                    </div>
                </div>

                {/* Form side */}
                <div className="flex min-h-svh flex-col px-4 py-5 md:px-10">
                    <div className="flex items-center justify-between">
                        <Logo />
                        <Button asChild variant="ghost" size="sm" className="rounded-full">
                            <Link href="/">Skip</Link>
                        </Button>
                    </div>

                    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
                        <FadeUp y={10}>
                            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
                            {subtitle && <p className="text-muted-foreground mt-1.5 text-sm">{subtitle}</p>}
                        </FadeUp>

                        <div className="mt-6">{children}</div>

                        {footer && (
                            <FadeUp delay={0.35} y={6} className="text-muted-foreground mt-6 text-center text-sm">
                                {footer}
                            </FadeUp>
                        )}
                    </div>
                </div>
            </div>
        </MotionConfig>
    );
}