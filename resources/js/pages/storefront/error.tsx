import { Head, Link } from '@inertiajs/react';
import { ServerCrash } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ERROR_PAGES, ERROR_PAGE_ICONS } from '@/config/extras';
import StorefrontLayout from '@/layouts/storefront-layout';

type ErrorPageProps = {
    status?: number;
    cartCount?: number;
};

export default function ErrorPage({ status = 404, cartCount = 0 }: ErrorPageProps) {
    const info = ERROR_PAGES[status] ?? ERROR_PAGES[500];
    const Icon = ERROR_PAGE_ICONS[status] ?? ServerCrash;
    // these can work again after a reload; a 404 or 403 will not
    const canReload = status === 419 || status === 429 || status === 500 || status === 503;

    return (
        <StorefrontLayout cartCount={cartCount}>
            <Head title={`${info.title} - Mobile Bazar`} />

            <div className="mx-auto flex max-w-md flex-col items-center px-2 py-12 text-center md:py-20">
                <span className="bg-muted text-muted-foreground flex size-24 items-center justify-center rounded-full">
                    <Icon className="size-10" strokeWidth={1.4} />
                </span>

                <p className="text-primary mt-6 text-sm font-semibold tracking-widest">ERROR {status}</p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">{info.title}</h1>
                <p className="text-muted-foreground mt-2 text-sm md:text-base">{info.message}</p>

                <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
                    <Button asChild className="h-12 rounded-full px-8">
                        <Link href="/">Go to home</Link>
                    </Button>

                    {canReload ? (
                        <Button
                            type="button"
                            variant="outline"
                            className="h-12 rounded-full px-8"
                            onClick={() => window.location.reload()}
                        >
                            Try again
                        </Button>
                    ) : (
                        <Button asChild variant="outline" className="h-12 rounded-full px-8">
                            <Link href="/products">Browse products</Link>
                        </Button>
                    )}
                </div>
            </div>
        </StorefrontLayout>
    );
}