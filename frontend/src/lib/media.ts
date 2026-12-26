import { resolveWpUrl, WP_UPLOADS_PATH } from '@/lib/wordpress';

const PUBLIC_WP_URL = resolveWpUrl(process.env.NEXT_PUBLIC_WORDPRESS_URL);

/** Hosts that once served this content and may survive in stored CMS URLs. */
const RETIRED_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  'grills.launchpreview.live',
]);

/**
 * Normalizes an image or media URL.
 *
 * WordPress uploads load from WordPress, so new media appears without a
 * frontend deploy. URLs still naming a retired host are moved to the current
 * backend; everything else is returned unchanged.
 */
export function normalizeMediaUrl(url: string): string {
  const uploadsIndex = url.indexOf(WP_UPLOADS_PATH);

  if (uploadsIndex === -1 || !URL.canParse(url)) {
    return url;
  }

  return RETIRED_HOSTS.has(new URL(url).hostname)
    ? `${PUBLIC_WP_URL}${url.slice(uploadsIndex)}`
    : url;
}

/** Returns the URL of an image bundled with the frontend. */
export function getWpUploadUrl(filename: string): string {
  return `/media/uploads/${filename}`;
}
