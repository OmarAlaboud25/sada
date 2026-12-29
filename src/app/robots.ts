import { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site-url'

/* ═══ Dynamic Robots.txt ═══
   Next.js automatically serves this at /robots.txt.
   Replaces the static public/robots.txt. */

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
