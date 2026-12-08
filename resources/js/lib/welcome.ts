/** Same name on the server: the home route checks this cookie. */
export const WELCOME_COOKIE = 'mb_welcomed';

/**
 * Remember that this visitor has seen the welcome page, so the home page is
 * shown from now on. Call it when they tap any button on the welcome page.
 */
export function markWelcomed(): void {
    try {
        document.cookie = `${WELCOME_COOKIE}=1;path=/;max-age=31536000;SameSite=Lax`;
    } catch {
        /* cookies blocked: they will simply see the welcome page again */
    }
}