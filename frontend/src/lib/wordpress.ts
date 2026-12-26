/*
 * WordPress origin shared by the API client, media URLs, and next.config.ts.
 * Safe for the client bundle: it holds no secrets.
 */

/** Backend used when no environment variable names one. */
export const DEFAULT_WP_URL = 'https://securitypreview.online/backend';

/** Uploads path relative to the WordPress install. */
export const WP_UPLOADS_PATH = '/wp-content/uploads/';

/** Returns the first non-empty URL, without trailing slashes. */
export function resolveWpUrl(...candidates: (string | undefined)[]): string {
  const configured = candidates.find(
    (candidate) => candidate !== undefined && candidate.trim() !== '',
  );

  return (configured ?? DEFAULT_WP_URL).trim().replace(/\/+$/, '');
}
