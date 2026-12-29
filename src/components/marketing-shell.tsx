'use client'

import type { ReactNode } from 'react'
import dynamic from 'next/dynamic'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import { APP_CONFIG } from '@/lib/config'
import { MessageCircle } from 'lucide-react'

const CookieConsent = dynamic(() => import('@/components/cookie-consent'), { ssr: false })
const BackToTop = dynamic(() => import('@/components/back-to-top'), { ssr: false })

export default function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 pt-16 sm:pt-18 relative">
        {children}
      </main>
      <Footer />
      <CookieConsent />
      <BackToTop />
      <a
        href={APP_CONFIG.social.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="التواصل عبر واتساب"
        className="fixed bottom-24 end-1 sm:end-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-[0_8px_30px_rgba(6,96,112,.35)] transition-transform hover:-translate-y-1"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </>
  )
}
