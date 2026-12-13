import type { NextConfig } from 'next';

// Static export for Cloudflare Pages drag-and-drop (owner order 2026-12-13:
// no admin panel, static only). `npm run build` emits out/ — zip its
// contents at zip root and drag-drop into Cloudflare Pages.
// Redirects live in public/_redirects, headers in public/_headers
// (redirects()/headers() are unsupported with output: 'export').
const nextConfig: NextConfig = {
  output: 'export',
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },

  // No /_next/image optimizer on static hosting — images are pre-optimized
  // in public/ and served as-is. remotePatterns kept so YouTube thumbnails
  // (i.ytimg.com) still work if a server runtime ever returns.
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
        pathname: '/vi/**',
      },
    ],
  },
};

export default nextConfig;
