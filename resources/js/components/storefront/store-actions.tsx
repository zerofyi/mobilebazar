import { MessageCircle, Navigation, Phone } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { directionsUrl, whatsappUrl } from '@/lib/stores';
import type { StoreDetail } from '@/types/stores';

type StoreActionsProps = { store: StoreDetail };

/** Call | WhatsApp | Directions. Used in the phone sticky bar and on desktop. */
export function StoreActions({ store }: StoreActionsProps) {
    return (
        <>
            <Button asChild variant="outline" className="h-12 flex-1 rounded-full text-base shadow-none">
                <a href={`tel:${store.phone}`}>
                    <Phone className="size-5" />
                    Call
                </a>
            </Button>

            {store.whatsapp && (
                <Button
                    asChild
                    variant="outline"
                    size="icon"
                    className="size-12 shrink-0 rounded-full shadow-none"
                >
                    <a
                        href={whatsappUrl(store.whatsapp, `Hi, I am contacting ${store.name}`)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Chat on WhatsApp"
                    >
                        <MessageCircle className="size-5" />
                    </a>
                </Button>
            )}

            <Button asChild className="h-12 flex-1 rounded-full text-base">
                <a href={directionsUrl(store)} target="_blank" rel="noreferrer">
                    <Navigation className="size-5" />
                    Directions
                </a>
            </Button>
        </>
    );
}