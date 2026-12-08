import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

import { CartFlightLayer } from './cart-flight-layer';
import { SplashScreen } from './splash-screen';

/**
 * Wrap a layout in this once. It makes every animation inside respect the
 * device's "reduce motion" setting, and mounts the add-to-cart flight layer
 * and the loading screen. Toasts go through sonner (see ui/sonner).
 */
export function MotionProvider({ children }: { children: ReactNode }) {
    return (
        <MotionConfig reducedMotion="user">
            <SplashScreen />
            <CartFlightLayer />
            {children}
        </MotionConfig>
    );
}