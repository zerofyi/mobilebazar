import { Head, Link } from '@inertiajs/react';
import { BadgeCheck, Sparkles } from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';

import { Button } from '@/components/ui/button';
import { STORE_NAME } from '@/config/storefront';
import { EASE_OUT } from '@/lib/motion';
import { markWelcomed } from '@/lib/welcome';
import type { Product } from '@/types/storefront';

import { AppImage } from '@/components/storefront/app-image';
import { LogoMark } from '@/components/storefront/logo';
import { FloatingCard } from '@/components/storefront/floating-card';
import { Stagger, StaggerItem } from '@/components/storefront/stagger';

type WelcomePageProps = {
    products?: Product[];
};

export default function WelcomePage({ products = [] }: WelcomePageProps) {
    return (
        <MotionConfig reducedMotion="user">
            <Head title={`Welcome - ${STORE_NAME}`} />

            <div className="bg-background text-foreground relative flex min-h-svh flex-col overflow-hidden">
                {/* brand colour at the top, fading into the page */}
                <div
                    aria-hidden
                    className="from-primary via-primary/50 to-background absolute inset-x-0 top-0 h-[62svh] bg-gradient-to-b"
                />

                <main
                    className="relative mx-auto flex w-full max-w-md flex-1 flex-col px-6"
                    style={{
                        paddingTop: 'calc(env(safe-area-inset-top) + 1.5rem)',
                        paddingBottom: 'calc(env(safe-area-inset-bottom) + 1.5rem)',
                    }}
                >
                    {/* Logo + name */}
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, ease: EASE_OUT }}
                        className="text-primary-foreground flex items-center justify-center gap-2.5"
                    >
                        <LogoMark className="size-10" />
                        <span className="text-xl font-extrabold tracking-tight">{STORE_NAME}</span>
                    </motion.div>

                    {/* Floating product cards */}
                    <div className="flex flex-1 items-center justify-center py-8">
                        <div className="relative h-72 w-full max-w-xs">
                            <FloatingCard className="absolute top-2 left-1/2 -ml-[5.5rem] w-44" rotate={-5} distance={9} duration={4.2}>
                                <div className="bg-muted aspect-[3/4] overflow-hidden rounded-[2rem] shadow-2xl ring-4 ring-white/40">
                                    {products[0]?.image && (
                                        <AppImage
                                            src={products[0].image}
                                            alt=""
                                            className="size-full object-cover"
                                            fallback={null}
                                        />
                                    )}
                                </div>
                            </FloatingCard>

                            <FloatingCard className="absolute right-0 bottom-0 w-28" rotate={8} delay={0.15} distance={7} duration={3.6}>
                                <div className="bg-muted ring-background aspect-square overflow-hidden rounded-3xl shadow-xl ring-4">
                                    {(products[1] ?? products[0])?.image && (
                                        <AppImage
                                            src={(products[1] ?? products[0]).image!}
                                            alt=""
                                            className="size-full object-cover"
                                            fallback={null}
                                        />
                                    )}
                                </div>
                            </FloatingCard>

                            <FloatingCard className="absolute bottom-14 left-0" rotate={-4} delay={0.3} distance={6} duration={3.2}>
                                <div className="bg-background flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold shadow-lg">
                                    <BadgeCheck className="size-4 text-green-600" />
                                    100% Genuine
                                </div>
                            </FloatingCard>

                            <motion.span
                                aria-hidden
                                className="text-primary-foreground absolute top-0 right-3"
                                initial={{ opacity: 0, scale: 0.4 }}
                                animate={{ opacity: 1, scale: [1, 1.2, 1], rotate: [0, 14, 0] }}
                                transition={{
                                    opacity: { duration: 0.4, delay: 0.5 },
                                    scale: { duration: 2.4, delay: 0.5, repeat: Infinity, ease: 'easeInOut' },
                                    rotate: { duration: 2.4, delay: 0.5, repeat: Infinity, ease: 'easeInOut' },
                                }}
                            >
                                <Sparkles className="size-9 fill-current" />
                            </motion.span>
                        </div>
                    </div>

                    {/* Headline, buttons, terms */}
                    <Stagger gap={0.07} delay={0.35} className="flex flex-col items-center text-center">
                        <StaggerItem>
                            <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                                Phones you can trust.
                                <br />
                                Anytime, anywhere.
                            </h1>
                        </StaggerItem>

                        <StaggerItem>
                            <p className="text-muted-foreground mt-3 max-w-xs text-sm">
                                New and certified used mobiles, watches and accessories, with warranty.
                            </p>
                        </StaggerItem>

                        <StaggerItem className="mt-7 w-full">
                            <div className="flex flex-col gap-3">
                                <Button
                                    asChild
                                    size="lg"
                                    className="bg-foreground text-background hover:bg-foreground/90 h-14 w-full rounded-full text-base"
                                >
                                    <Link href="/register" onClick={markWelcomed}>
                                        Get Started
                                    </Link>
                                </Button>

                                <Button asChild variant="secondary" size="lg" className="h-14 w-full rounded-full text-base">
                                    <Link href="/login" onClick={markWelcomed}>
                                        I already have an account
                                    </Link>
                                </Button>

                                {/* Delete this button if you want everyone to sign up first */}
                                <Button asChild variant="ghost" className="text-muted-foreground h-10 w-full rounded-full">
                                    <Link href="/" onClick={markWelcomed}>
                                        Browse the shop first
                                    </Link>
                                </Button>
                            </div>
                        </StaggerItem>

                        <StaggerItem>
                            <p className="text-muted-foreground mt-5 max-w-xs text-xs leading-relaxed">
                                By continuing you agree to our{' '}
                                <Link href="/policies/terms" className="text-foreground underline underline-offset-2">
                                    Terms of Service
                                </Link>{' '}
                                and{' '}
                                <Link href="/policies/privacy" className="text-foreground underline underline-offset-2">
                                    Privacy Policy
                                </Link>
                                .
                            </p>
                        </StaggerItem>
                    </Stagger>
                </main>
            </div>
        </MotionConfig>
    );
}