import { useEffect, useState } from 'react';

/** true for a moment after you call the setter. */
export function useFlash(ms = 2500): [boolean, () => void] {
    const [on, setOn] = useState(false);

    useEffect(() => {
        if (!on) return;
        const t = setTimeout(() => setOn(false), ms);
        return () => clearTimeout(t);
    }, [on, ms]);

    return [on, () => setOn(true)];
}
