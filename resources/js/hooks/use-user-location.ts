import { useCallback, useState } from 'react';

import type { Coords } from '@/lib/distance';

type Status = 'idle' | 'loading' | 'granted' | 'denied' | 'unsupported';

/** Asks for the visitor's location only when request() is called (e.g. a button tap). */
export function useUserLocation() {
    const [status, setStatus] = useState<Status>('idle');
    const [coords, setCoords] = useState<Coords | null>(null);

    const request = useCallback(() => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
            setStatus('unsupported');
            return;
        }

        setStatus('loading');
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
                setStatus('granted');
            },
            () => setStatus('denied'),
            { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
        );
    }, []);

    const clear = useCallback(() => {
        setCoords(null);
        setStatus('idle');
    }, []);

    return { status, coords, request, clear };
}