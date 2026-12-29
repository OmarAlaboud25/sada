'use client'

import { motion } from 'framer-motion'
import { Compass, Home, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath } from '@/lib/locale'

/* ═══ Custom 404 — Not Found ═══
   Branded 404 page matching the SADA design system.
   Features: animated brand diamond, compass icon, CTA to home. */

export default function NotFound() {
  const { lang, t } = useT()
  const helpfulLinks = [
    { href: '/about', label: t('nav.about') },
    { href: '/services', label: t('nav.services') },
    { href: '/portfolio', label: t('nav.portfolio') },
    { href: '/clients', label: t('nav.clients') },
  ]

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6 overflow-hidden relative">
      <title>404 — {t('common.notFoundTitle')} | صدى</title>
      {/* Background atmospheric glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(var(--brand-500-rgb),0.06) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />

      <div className="text-center max-w-lg relative z-10">
        {/* Animated Brand Diamond */}
        <motion.div
          className="relative inline-flex items-center justify-center mb-8"
          initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
          animate={{ opacity: 1, scale: 1, rotate: 45 }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
        >
          <div
            className="w-20 h-20 border-2 rounded-sm"
            style={{
              borderColor: 'var(--brand-500)',
              boxShadow: '0 0 40px rgba(var(--brand-500-rgb), 0.2)',
            }}
          />
          <motion.div
            className="absolute inset-3 border rounded-sm"
            style={{ borderColor: 'var(--brand-400)' }}
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>

        {/* 404 Number */}
        <motion.h1
          className="text-7xl sm:text-8xl font-bold mb-4 leading-none"
          style={{
            color: 'var(--brand-500)',
            fontFamily: 'var(--font-heading)',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          404
        </motion.h1>

        {/* Compass Icon */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-4"
        >
          <Compass
            className="w-8 h-8 mx-auto"
            style={{ color: 'var(--brand-400)' }}
          />
        </motion.div>

        <motion.h2
          className="text-2xl sm:text-3xl font-semibold mb-3 text-foreground"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          {t('common.notFoundTitle')}
        </motion.h2>

        <motion.p
          className="text-muted-foreground mb-8 max-w-sm mx-auto leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {t('common.notFoundDescription')}
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
        >
          <Link href={buildLocalizedPath('/', lang)} className="w-full sm:w-auto">
            <Button
              className="w-full min-h-[44px] text-white font-semibold px-8 py-3 rounded-lg btn-premium gap-2"
              size="lg"
            >
              <Home className="w-4 h-4" />
              {t('common.backToHome')}
            </Button>
          </Link>
          <Link href={buildLocalizedPath('/contact', lang)} className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="w-full min-h-[44px] font-semibold px-8 py-3 rounded-lg gap-2 border-brand/20 text-brand hover:bg-brand/[0.08]"
              size="lg"
            >
              {t('nav.contact')}
              <ArrowRight className="w-4 h-4 ms-1" />
            </Button>
          </Link>
        </motion.div>

        {/* Helpful Links */}
        <motion.div
          className="mt-12 flex flex-wrap items-center justify-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.45 }}
        >
          {helpfulLinks.map((item) => (
            <Link
              key={item.href}
              href={buildLocalizedPath(item.href, lang)}
              className="text-sm text-muted-foreground hover:text-brand transition-colors duration-200 px-3 py-1.5 rounded-lg hover:bg-brand/[0.06]"
            >
              {item.label}
            </Link>
          ))}
        </motion.div>
      </div>
    </div>
  )
}
