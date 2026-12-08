import { FadeUp } from './fade-up';

type AuthStatusBannerProps = {
    /** Flash message from the server (e.g. a password-reset link was sent). Renders nothing when empty. */
    status?: string;
};

/** Green status banner shown above auth forms. */
export function AuthStatusBanner({ status }: AuthStatusBannerProps) {
    if (!status) return null;

    return (
        <FadeUp y={-6} className="mb-4">
            <p role="status" className="rounded-xl bg-green-600/10 px-3 py-2 text-sm font-medium text-green-700 dark:text-green-400">
                {status}
            </p>
        </FadeUp>
    );
}
