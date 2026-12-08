import { useReducedMotion } from 'motion/react';
import { ArrowUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type BackToTopProps = { className?: string };

/** A button that scrolls the page smoothly back to the top. */
export function BackToTop({ className }: BackToTopProps) {
    const reduceMotion = useReducedMotion();

    return (
        <div className={cn('flex justify-center', className)}>
            <Button
                type="button"
                variant="outline"
                onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })}
                className="group h-11 rounded-full px-6 shadow-none"
            >
                <ArrowUp className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
                Back to top
            </Button>
        </div>
    );
}