import type { StoreDetail } from '@/types/stores';

export const storeHref = (store: Pick<StoreDetail, 'id' | 'slug'>): string => `/stores/${store.slug ?? store.id}`;

export const directionsUrl = (store: StoreDetail): string => {
    if (store.mapsUrl) return store.mapsUrl;
    if (store.lat != null && store.lng != null) {
        return `https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store.name} ${store.address}`)}`;
};

export const whatsappUrl = (number: string, text?: string): string =>
    `https://wa.me/${number.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;