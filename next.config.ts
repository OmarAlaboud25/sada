import path from 'path'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,

  // ─── TypeScript ──────────────────────────────────────────────────────────
  // REMOVED: ignoreBuildErrors — this was hiding real type errors.
  // All TypeScript errors must be fixed properly.
  typescript: {
    ignoreBuildErrors: false,
  },

  // ─── React ───────────────────────────────────────────────────────────────
  // FIXED: reactStrictMode was disabled — re-enabled.
  // Strict mode catches bugs like double invocations of effects.
  reactStrictMode: true,

  // ─── Turbopack compatibility ───────────────────────────────────────────────
  turbopack: {
    root: path.resolve(__dirname),
  },

  // ─── Images ──────────────────────────────────────────────────────────────
  // Next.js image optimization with modern formats
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'sada.agency',
      },
      {
        protocol: 'https',
        hostname: 'www.sada.agency',
      },
      {
        protocol: 'https',
        hostname: 'sada-agency.vercel.app',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/ladqg1fb/image/upload/f_auto/q_auto/hero-dark-poster.png',
        search: '',
      },
    ],
  },

  // ─── Security Headers ────────────────────────────────────────────────────
  // Applied globally to all routes.
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          ...(process.env.NODE_ENV === 'production'
            ? [{
                key: 'Strict-Transport-Security',
                value: 'max-age=63072000; includeSubDomains; preload',
              }]
            : []),
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'off',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
      // Cache public image assets aggressively; let Next.js handle HTML and _next routes by default.
      {
        source: '/images/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },

  // ─── Redirects ───────────────────────────────────────────────────────────
  async redirects() {
    return [
      { source: '/ar', destination: '/', permanent: true },
      { source: '/ar/:path*', destination: '/:path*', permanent: true },
      { source: '/en', destination: '/', permanent: true },
      { source: '/en/:path*', destination: '/:path*', permanent: true },
      { source: '/blog', destination: '/', permanent: true },
      { source: '/blog/:path*', destination: '/', permanent: true },
    ]
  },

  // ─── Webpack ─────────────────────────────────────────────────────────────
  // Exclude heavy optional Three.js extras from the bundle
  webpack: (config) => {
    // Mark some Three.js post-processing modules as external if not needed
    config.resolve.alias = {
      ...config.resolve.alias,
    }
    return config
  },
}

export default nextConfig
