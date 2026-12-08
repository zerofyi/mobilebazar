/**
 * Nav-link match for the storefront chrome: home matches "/" exactly,
 * everything else matches itself and its children.
 *
 * Self-contained on purpose: the storefront header/nav components use
 * this instead of the app-wide useCurrentUrl hook, so the shop never
 * depends on that hook's shape.
 */
export function isActivePath(currentUrl: string, href: string): boolean {
    const path = currentUrl.split('?')[0].split('#')[0];

    return href === '/'
        ? path === '/'
        : path === href || path.startsWith(`${href}/`);
}
