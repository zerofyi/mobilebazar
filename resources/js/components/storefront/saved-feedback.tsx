import { AnimatePresence, motion } from 'motion/react';

/** "Changes saved" line that appears briefly under a form. Pair with useFlash. */
export function Saved({ show }: { show: boolean }) {
    return (
        <AnimatePresence initial={false}>
            {show && (
                <motion.p
                    key="saved"
                    role="status"
                    initial={{ opacity: 0, y: -4, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden text-center text-sm font-medium text-green-600"
                >
                    Changes saved
                </motion.p>
            )}
        </AnimatePresence>
    );
}
