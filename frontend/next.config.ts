import type { NextConfig } from 'next';

import { DEFAULT_WP_URL, resolveWpUrl, WP_UPLOADS_PATH } from './src/lib/wordpress';

/**
 * Derives image remotePatterns for the WordPress uploads directory from the
 * configured backend URLs, so `next/image` may optimise media served by the CMS.
 * `01-TECH-STACK.md` §6: delivery is `<Image>` with `remotePatterns` allowing
 * the WordPress host, formats AVIF → WebP → original.
 */
function wordpressRemotePatterns(): NonNullable<
  NonNullable<NextConfig['images']>['remotePatterns']
> {
  const bases = [
    DEFAULT_WP_URL,
    process.env.WP_API_BASE_URL,
    process.env.NEXT_PUBLIC_WORDPRESS_URL,
  ].map((base) => resolveWpUrl(base));

  return [...new Set(bases)].filter((base) => URL.canParse(base)).map((base) => {
    const url = new URL(base);

    return {
      protocol: url.protocol === 'https:' ? 'https' : 'http',
      hostname: url.hostname,
      port: url.port,
      // WordPress may live in a subdirectory, e.g. /backend.
      pathname: `${url.pathname.replace(/\/$/, '')}${WP_UPLOADS_PATH}**`,
    };
  });
}

const nextConfig = {
  reactStrictMode: true,
  experimental: {
    cpus: 1,
  },
  images: {
    dangerouslyAllowLocalIP: true,
    qualities: [75, 90],
    formats: ['image/avif', 'image/webp'],
    remotePatterns: wordpressRemotePatterns(),
  },
} satisfies NextConfig;

export default nextConfig;
