import { Link } from '@inertiajs/react';
import { LifeBuoy, Lock } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { Logo } from '@/components/storefront/logo';
import { PageContainer } from './page-container';

type MinimalDesktopHeaderProps = { label: string };

/** Desktop header for checkout-style pages: just the logo, a label and help. */
export function MinimalDesktopHeader({ label }: MinimalDesktopHeaderProps) {
    return (
        <div className="hidden lg:block">
            <PageContainer className="flex h-[72px] items-center justify-between">
                <Logo />
                <p className="text-muted-foreground flex items-center gap-2 text-sm font-medium">
                    <Lock className="size-4" />
                    {label}
                </p>
                <Button asChild variant="ghost" className="rounded-full">
                    <Link href="/support">
                        <LifeBuoy className="size-4" />
                        Need help?
                    </Link>
                </Button>
            </PageContainer>
        </div>
    );
}