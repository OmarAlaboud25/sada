'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, RotateCcw, Home } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath } from '@/lib/locale'

/* ═══ Global Error Boundary ═══
   Catches runtime errors in any route.
   Must be a client component. */

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const { lang, t } = useT()

  useEffect(() => {
    console.error('[GlobalError]', error)
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background px-6 text-center">
      <title>خطأ في الموقع | صدى</title>
      {/* Animated icon */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="mb-8"
      >
        <div
          className="flex items-center justify-center w-20 h-20 rounded-full"
          style={{
            background: 'rgba(var(--brand-500-rgb), 0.1)',
            boxShadow: '0 0 40px rgba(var(--brand-500-rgb), 0.15)',
          }}
        >
          <AlertTriangle className="w-10 h-10" style={{ color: 'var(--brand-500)' }} />
        </div>
      </motion.div>

      <motion.h1
        className="text-4xl sm:text-5xl font-bold mb-4"
        style={{ color: 'var(--brand-500)' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        500
      </motion.h1>

      <motion.p
        className="text-lg text-muted-foreground max-w-md mb-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        {t('common.somethingWentWrong')}
      </motion.p>

      <motion.p
        className="text-sm text-muted-foreground/70 max-w-md mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25 }}
      >
        {t('common.errorDescription')}
      </motion.p>

      <motion.div
        className="flex items-center gap-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Button
          onClick={reset}
          className="min-h-[44px] text-white font-semibold px-6 py-3 rounded-lg btn-premium gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          {t('common.tryAgain')}
        </Button>
        <Link href={buildLocalizedPath('/', lang)}>
          <Button
            variant="outline"
            className="min-h-[44px] font-semibold px-6 py-3 rounded-lg gap-2 border-brand/20 text-brand hover:bg-brand/[0.08]"
          >
            <Home className="w-4 h-4" />
            {t('common.backToHome')}
          </Button>
        </Link>
      </motion.div>
    </div>
  )
}
