import { Badge } from '@/components/ui/badge';
import { ORDER_STATUS } from '@/config/commerce';
import { cn } from '@/lib/utils';
import type { OrderStatus } from '@/types/commerce';

type OrderStatusBadgeProps = { status: OrderStatus; className?: string };

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
    const meta = ORDER_STATUS[status];

    return (
        <Badge
            variant="secondary"
            className={cn('shrink-0 rounded-full border-0 px-2.5 py-1 text-[11px] font-semibold', meta.className, className)}
        >
            {meta.label}
        </Badge>
    );
}