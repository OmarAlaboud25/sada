'use client'

import { motion } from 'framer-motion'

/* ═══ Marketing Loading Skeleton ═══
   Branded shimmer skeleton matching the marketing layout.
   Shows Navbar height spacer + centered animated brand loader.
   Automatically displayed by Next.js during navigation/route loading. */

const shimmerVariants = {
  start: { backgroundPosition: '-200% 0' },
  end: { backgroundPosition: '200% 0' },
}

function SkeletonPulse({ className }: { className: string }) {
  return (
    <motion.div
      className={className}
      style={{
        background: 'linear-gradient(90deg, var(--brand-500-12) 25%, var(--brand-500-24) 50%, var(--brand-500-12) 75%)',
        backgroundSize: '200% 100%',
      }}
      animate={{
        backgroundPosition: ['200% 0', '-200% 0'],
      }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut', repeatType: 'mirror' }}
    />
  )
}

export default function MarketingLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background pt-16">
      {/* Brand Diamond Loader */}
      <motion.div
        className="relative mb-8"
        initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
        animate={{ opacity: 1, scale: 1, rotate: 45 }}
        transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
      >
        <div
          className="w-16 h-16 border-2 rounded-sm"
          style={{
            borderColor: 'var(--brand-500)',
            boxShadow: '0 0 20px rgba(var(--brand-500-rgb), 0.3)',
          }}
        />
        <motion.div
          className="absolute inset-2 border rounded-sm"
          style={{ borderColor: 'var(--brand-400)' }}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>

      {/* Brand Name */}
      <motion.h1
        className="text-xl font-light tracking-[0.4em] uppercase mb-6"
        style={{ color: 'var(--brand-500)', fontFamily: 'var(--font-heading)' }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        SADA
      </motion.h1>

      {/* Loading Bar */}
      <motion.div
        className="h-[2px] overflow-hidden rounded-full"
        style={{ width: '100px', background: 'var(--brand-500-12)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.5 }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{
            background: 'linear-gradient(90deg, var(--brand-700), var(--brand-500), var(--brand-300))',
          }}
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 1.2, delay: 0.5, ease: 'easeInOut' }}
        />
      </motion.div>

      {/* Skeleton Content Hints */}
      <div className="mt-16 w-full max-w-5xl mx-auto px-6 space-y-6">
        <SkeletonPulse className="h-8 w-1/3 mx-auto rounded-lg" />
        <SkeletonPulse className="h-4 w-2/3 mx-auto rounded-md" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
          <SkeletonPulse className="h-32 rounded-2xl" />
          <SkeletonPulse className="h-32 rounded-2xl" />
          <SkeletonPulse className="h-32 rounded-2xl" />
        </div>
      </div>
    </div>
  )
}
