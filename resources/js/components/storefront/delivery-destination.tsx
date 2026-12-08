import { MapPin, Store as StoreIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { Order } from '@/types/commerce';

import { AddressDetails } from './address-card';

type DeliveryDestinationProps = { order: Order };

/** One pickup-vs-delivery rendering: icon, address/store, and a directions link for pickup. */
export function DeliveryDestination({ order }: DeliveryDestinationProps) {
    if (order.deliveryMethod === 'pickup' && order.store) {
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${order.store.name} ${order.store.address}`)}`;
        return (
            <div className="flex items-start gap-2.5 text-sm">
                <StoreIcon className="text-primary mt-0.5 size-4 shrink-0" />
                <div className="min-w-0">
                    <p className="font-semibold">{order.store.name}</p>
                    <p className="text-muted-foreground mt-1">
                        {order.store.address}, {order.store.city}
                    </p>
                    <Button asChild variant="outline" size="sm" className="mt-3 rounded-full">
                        <a href={mapsUrl} target="_blank" rel="noreferrer">
                            Get directions
                        </a>
                    </Button>
                </div>
            </div>
        );
    }

    if (order.address) {
        return (
            <div className="flex items-start gap-2.5 text-sm">
                <MapPin className="text-primary mt-0.5 size-4 shrink-0" />
                <AddressDetails address={order.address} />
            </div>
        );
    }

    return null;
}
