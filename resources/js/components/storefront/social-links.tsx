import { Button } from '@/components/ui/button';
import { SOCIAL_LINKS, type SocialId } from '@/config/social';
import { cn } from '@/lib/utils';

/** Simple line icons drawn here, so the footer needs no extra icon package. */
function SocialIcon({ id, className }: { id: SocialId; className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className={className}
        >
            {id === 'instagram' && (
                <>
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </>
            )}
            {id === 'facebook' && <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />}
            {id === 'youtube' && (
                <>
                    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                    <path d="m10 15 5-3-5-3z" />
                </>
            )}
            {id === 'x' && (
                <>
                    <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                    <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
                </>
            )}
        </svg>
    );
}

type SocialLinksProps = { className?: string };

export function SocialLinks({ className }: SocialLinksProps) {
    return (
        <ul className={cn('flex items-center gap-2', className)}>
            {SOCIAL_LINKS.map(({ id, label, href }) => (
                <li key={id}>
                    <Button asChild variant="outline" size="icon" className="size-10 rounded-full shadow-none">
                        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}>
                            <SocialIcon id={id} className="size-[18px]" />
                        </a>
                    </Button>
                </li>
            ))}
        </ul>
    );
}