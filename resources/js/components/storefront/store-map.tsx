import type { StoreDetail } from '@/types/stores';

type StoreMapProps = { store: StoreDetail };

/** Free Google Maps embed (no API key). Loads only when scrolled into view. */
export function StoreMap({ store }: StoreMapProps) {
    const query =
        store.lat != null && store.lng != null
            ? `${store.lat},${store.lng}`
            : encodeURIComponent(`${store.name} ${store.address} ${store.city}`);

    return (
        <div className="bg-muted aspect-video overflow-hidden rounded-2xl border md:aspect-[21/9]">
            <iframe
                title={`Map showing ${store.name}`}
                src={`https://maps.google.com/maps?q=${query}&z=15&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="size-full border-0"
            />
        </div>
    );
}