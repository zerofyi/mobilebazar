import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

/**
 * True while a visit to the SAME page is loading (a filter, sort or page
 * change). Visits to other pages are ignored. `delay` stops a skeleton from
 * flashing when the response is fast.
 */
export function useNavigationLoading(delay = 150): boolean {
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined;

        const clear = () => {
            if (timer) clearTimeout(timer);
            timer = undefined;
        };

        const removeStart = router.on('start', (event) => {
            if (event.detail.visit.url.pathname !== window.location.pathname) return;
            clear();
            timer = setTimeout(() => setLoading(true), delay);
        });

        const removeFinish = router.on('finish', () => {
            clear();
            setLoading(false);
        });

        return () => {
            removeStart();
            removeFinish();
            clear();
        };
    }, [delay]);

    return loading;
}