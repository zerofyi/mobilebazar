import { router } from '@inertiajs/react';

type PostData = Parameters<typeof router.post>[1];
type PostOptions = Parameters<typeof router.post>[2];
type PatchData = Parameters<typeof router.patch>[1];
type PatchOptions = Parameters<typeof router.patch>[2];
type DeleteOptions = Parameters<typeof router.delete>[1];

/**
 * Every cart / wishlist / order / address action goes through here, so
 * the request shape lives in ONE place.
 */
export function postIfBackend(url: string, data: PostData, options?: PostOptions): void {
    router.post(url, data, options);
}

/** PATCH a storefront endpoint. */
export function patchIfBackend(url: string, data: PatchData, options?: PatchOptions): void {
    router.patch(url, data, options);
}

/** DELETE a storefront endpoint. */
export function deleteIfBackend(url: string, options?: DeleteOptions): void {
    router.delete(url, options);
}
