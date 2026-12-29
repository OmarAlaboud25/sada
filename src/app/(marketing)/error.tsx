'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, RotateCcw, Home, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath } from '@/lib/locale'

/* ═══ Marketing Error Boundary ═══
   Catches errors within the (marketing) route group.
   Styled to match the marketing site design. */

export default function MarketingError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const { lang, t } = useT()

  useEffect(() => {
    console.error('[MarketingError]', error)
  }, [error])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <title>خطأ في الصفحة | صدى</title>
      <div className="text-center max-w-lg">
        {/* Animated Brand Diamond */}
        <motion.div
          className="relative inline-flex items-center justify-center mb-8"
          initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
          animate={{ opacity: 1, scale: 1, rotate: 45 }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
        >
          <div
            className="w-16 h-16 border-2 rounded-sm"
            style={{
              borderColor: 'var(--brand-500)',
              boxShadow: '0 0 30px rgba(var(--brand-500-rgb), 0.25)',
            }}
          />
          <AlertTriangle
            className="absolute w-6 h-6"
            style={{ color: 'var(--brand-500)', rotate: '-45deg' }}
          />
        </motion.div>

        <motion.h1
          className="text-5xl sm:text-6xl font-bold mb-4"
          style={{ color: 'var(--brand-500)', fontFamily: 'var(--font-heading)' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          {t('common.error')}
        </motion.h1>

        <motion.p
          className="text-lg text-muted-foreground mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {t('common.somethingWentWrong')}
        </motion.p>

        <motion.p
          className="text-sm text-muted-foreground/60 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          {t('common.errorDescription')}
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Button
            onClick={reset}
            className="w-full sm:w-auto min-h-[44px] text-white font-semibold px-8 py-3 rounded-lg btn-premium gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            {t('common.tryAgain')}
          </Button>
          <Link href={buildLocalizedPath('/', lang)} className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="w-full min-h-[44px] font-semibold px-8 py-3 rounded-lg gap-2 border-brand/20 text-brand hover:bg-brand/[0.08]"
            >
              <Home className="w-4 h-4" />
              {t('common.backToHome')}
              <ArrowRight className="w-4 h-4 ms-1" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
