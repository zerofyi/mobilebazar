import { Link } from '@inertiajs/react';
import { LogIn, Pencil } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Shopper } from '@/types/storefront';

type ProfileCardProps = {
    /** null = guest. */
    user: Shopper | null;
};

const initials = (name: string) =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join('');

export function ProfileCard({ user }: ProfileCardProps) {
    if (!user) {
        return (
            <Card className="items-center gap-4 rounded-2xl p-6 text-center shadow-none">
                <span className="bg-primary/10 text-primary flex size-16 items-center justify-center rounded-full">
                    <LogIn className="size-7" />
                </span>
                <div>
                    <h2 className="text-lg font-semibold">Welcome to Mobile Bazar</h2>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Log in to track orders, save your wishlist and checkout faster.
                    </p>
                </div>
                <div className="grid w-full grid-cols-2 gap-2">
                    <Button asChild variant="outline" className="h-11 rounded-full">
                        <Link href="/register">Sign up</Link>
                    </Button>
                    <Button asChild className="h-11 rounded-full">
                        <Link href="/login">Log in</Link>
                    </Button>
                </div>
            </Card>
        );
    }

    return (
        <Card className="flex-row items-center gap-4 rounded-2xl p-4 shadow-none md:p-5">
            <Avatar className="size-16">
                {user.avatar && <AvatarImage src={user.avatar} alt="" />}
                <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                    {initials(user.name)}
                </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
                <h2 className="truncate text-base font-semibold md:text-lg">{user.name}</h2>
                {user.phone && <p className="text-muted-foreground truncate text-sm">{user.phone}</p>}
                {user.email && <p className="text-muted-foreground truncate text-sm">{user.email}</p>}
            </div>
            <Button asChild variant="outline" size="icon" className="shrink-0 rounded-full" aria-label="Edit profile">
                <Link href="/account/profile">
                    <Pencil className="size-4" />
                </Link>
            </Button>
        </Card>
    );
}