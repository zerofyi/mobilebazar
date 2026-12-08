import type { OrderItem } from '@/types/commerce';

import { LineItem } from './line-item';

type OrderItemsListProps = {
    items: OrderItem[];
    /** Link each item to its product page. Pass false on pages where items are not links (track order). */
    linkItems?: boolean;
};

/** "Items (N)" heading + the item rows. N is the sum of quantities. */
export function OrderItemsList({ items, linkItems = true }: OrderItemsListProps) {
    const count = items.reduce((n, i) => n + i.quantity, 0);

    return (
        <>
            <h2 className="text-base font-semibold">Items ({count})</h2>
            <div className="space-y-4">
                {items.map((item) => (
                    <LineItem key={item.id} {...item} href={linkItems ? item.href : undefined} />
                ))}
            </div>
        </>
    );
}
