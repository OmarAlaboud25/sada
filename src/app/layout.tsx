import type { Metadata } from "next";
import { APP_CONFIG } from '@/lib/config'
import { headers } from 'next/headers'
import { ThemeProvider } from '@/lib/theme-provider';
import { I18nProvider } from '@/lib/i18n';
import { normalizeLocale } from '@/lib/locale'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { SITE_URL } from '@/lib/site-url'
import AdminInlineGate from '@/components/admin-inline-gate'
import PageContentProvider from '@/components/page-content-provider'
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

function JsonLd() {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'وكالة صدى',
    url: SITE_URL,
    logo: `${SITE_URL}/logo.svg`,
    description: 'وكالة إبداع وتصميم وتسويق رقمي تقدم الهوية وتجارب رقمية وحلولًا إبداعية.',
    email: APP_CONFIG.email,
    telephone: APP_CONFIG.phone,
    sameAs: Object.values(APP_CONFIG.social),
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'وكالة صدى',
    url: SITE_URL,
    inLanguage: 'ar',
  };

  const serializeJsonLd = (value: object) => JSON.stringify(value).replace(/</g, '\\u003c')

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteSchema) }} />
    </>
  );
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'صدى — وكالة إبداع وتسويق رقمي', template: '%s — صدى' },
  description: 'وكالة صدى للإبداع وصناعة العلامات وتجارب المستخدم والتسويق الرقمي.',
  keywords: ['صدى', 'وكالة تسويق', 'هوية بصرية', 'تصميم', 'تطوير رقمي'],
  authors: [{ name: 'وكالة صدى' }],
  icons: { icon: '/logo.svg', shortcut: '/logo.svg', apple: '/logo.svg' },
  openGraph: {
    title: 'صدى — وكالة إبداع وتسويق رقمي',
    description: 'نصنع علامات تجارية وتجارب رقمية مؤثرة.',
    type: 'website',
    locale: 'ar_SY',
    siteName: 'وكالة صدى',
    images: [{ url: 'https://res.cloudinary.com/ladqg1fb/image/upload/f_auto/q_auto/hero-dark-poster.png', alt: 'صدى — خلفية بصرية داكنة' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'صدى — وكالة إبداع وتسويق رقمي',
    description: 'نصنع علامات تجارية وتجارب رقمية مؤثرة.',
    images: ['https://res.cloudinary.com/ladqg1fb/image/upload/f_auto/q_auto/hero-dark-poster.png'],
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const headersList = await headers()
  const locale = normalizeLocale(headersList.get('x-locale') ?? undefined)
  const session = await getServerSession(authOptions)
  const isAdmin = session?.user?.role === 'admin'
  let pageContent: Record<string, string> = {}

  try {
    const items = await db.pageContent.findMany({
      select: { key: true, value: true },
    })
    pageContent = Object.fromEntries(items.map(({ key, value }) => [key, value]))
  } catch (error) {
    console.error('Failed to load public page content', error)
  }

  return (
    <html lang="ar" dir="rtl" className="dark" suppressHydrationWarning>
      <body className="font-sans antialiased bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark" enableSystem={false}>
          <I18nProvider initialLocale={locale}>
            <PageContentProvider content={pageContent}>
              {isAdmin ? (
                <AdminInlineGate initialContent={pageContent}>
                  <a href="#main-content" className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-4 focus:start-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-background focus:text-foreground focus:border focus:border-brand">
                    تخطى إلى المحتوى
                  </a>
                  {children}
                  <JsonLd />
                  <Toaster />
                </AdminInlineGate>
              ) : (
                <>
                  <JsonLd />
                  <a href="#main-content" className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-4 focus:start-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-background focus:text-foreground focus:border focus:border-brand">
                    تخطى إلى المحتوى
                  </a>
                  {children}
                  <Toaster />
                </>
              )}
            </PageContentProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
