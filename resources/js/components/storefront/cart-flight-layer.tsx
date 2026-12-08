import { motion } from 'motion/react';
import { createPortal } from 'react-dom';

import { useCartFeedback } from '@/hooks/use-cart-feedback';
import { finishFlight, type Flight } from '@/lib/cart-feedback';

const FLIGHT_SECONDS = 0.6;
const END_SIZE = 28;

function FlyingThumb({ flight }: { flight: Flight }) {
    const { from, to } = flight;
    const endLeft = to.left + to.width / 2 - END_SIZE / 2;
    const endTop = to.top + to.height / 2 - END_SIZE / 2;

    return (
        <motion.div
            className="bg-primary absolute overflow-hidden shadow-lg"
            initial={{
                left: from.left,
                top: from.top,
                width: from.width,
                height: from.height,
                borderRadius: 16,
                opacity: 1,
            }}
            animate={{
                left: endLeft,
                top: endTop,
                width: END_SIZE,
                height: END_SIZE,
                borderRadius: END_SIZE / 2,
                opacity: [1, 1, 0],
            }}
            transition={{
                default: { duration: FLIGHT_SECONDS, ease: [0.45, 0, 0.55, 1] },
                // Different easing for sideways and upwards movement bends the path into an arc.
                top: { duration: FLIGHT_SECONDS, ease: [0.16, 0.7, 0.3, 1] },
                left: { duration: FLIGHT_SECONDS, ease: [0.5, 0, 0.75, 0.4] },
                opacity: { duration: FLIGHT_SECONDS, times: [0, 0.8, 1] },
            }}
            onAnimationComplete={() => finishFlight(flight.id)}
        >
            {flight.image && <img src={flight.image} alt="" draggable={false} className="size-full object-cover" />}
        </motion.div>
    );
}

/** Draws the product photos that are flying to the cart. Sits above everything. */
export function CartFlightLayer() {
    const { flights } = useCartFeedback();

    if (flights.length === 0) return null;

    return createPortal(
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]">
            {flights.map((flight) => (
                <FlyingThumb key={flight.id} flight={flight} />
            ))}
        </div>,
        document.body,
    );
}