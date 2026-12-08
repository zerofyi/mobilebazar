import { Link } from '@inertiajs/react';
import { Bell } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ACCOUNT_ENDPOINTS } from '@/config/account';
import { cn } from '@/lib/utils';

type NotificationBellProps = {
    hasUnread?: boolean;
    className?: string;
    /** Bigger button, used in the phone header. */
    large?: boolean;
};

export function NotificationBell({ hasUnread = false, className, large = false }: NotificationBellProps) {
    return (
        <Button
            asChild
            variant="ghost"
            size="icon"
            className={cn('relative rounded-full', large && 'size-11', className)}
            aria-label={hasUnread ? 'Notifications, you have unread' : 'Notifications'}
        >
            <Link href={ACCOUNT_ENDPOINTS.notifications}>
                <Bell className={large ? 'size-6' : 'size-5'} />
                {hasUnread && (
                    <span
                        className={cn(
                            'bg-destructive absolute size-2 rounded-full',
                            large ? 'top-2.5 right-3' : 'top-2 right-2.5',
                        )}
                    />
                )}
            </Link>
        </Button>
    );
}