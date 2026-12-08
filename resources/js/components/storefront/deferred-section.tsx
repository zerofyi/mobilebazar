import type { ReactNode } from 'react';

import { FadeUp } from './fade-up';

type DeferredSectionProps = {
    /** Kept for API compatibility with the design; sections now arrive with the page. */
    data?: string | string[];
    /** Kept for API compatibility; no longer shown. */
    fallback?: ReactNode;
    children: ReactNode;
};

/**
 * Section wrapper. The server sends every section with the page, so
 * the content renders straight away with the same fade-in.
 */
export function DeferredSection({ children }: DeferredSectionProps) {
    return <FadeUp y={6}>{children}</FadeUp>;
}
