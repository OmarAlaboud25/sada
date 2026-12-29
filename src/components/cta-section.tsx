'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, Phone, Diamond } from 'lucide-react'
import { useTheme } from '@/lib/theme-provider'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath } from '@/lib/locale'
import { APP_CONFIG } from '@/lib/config'
import EditableText from '@/components/editable-text'

export default function CtaSection() {
  const { theme } = useTheme()
  const { t, lang } = useT()
  const isLight = theme === 'light'

  return (
    <section id="contact" className="relative py-20 md:py-28 overflow-hidden cinematic-section section-brand-depth accent-veil">
      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-20" />

      {/* Animated gradient background with brand depth */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-brand/[0.06] via-transparent to-brand/[0.04]" />
        {/* Brand Nebula glow */}
        <div
          className="absolute top-1/3 right-0 w-[400px] h-[400px] rounded-full"
          style={{
            background: 'radial-gradient(circle at 40% 35%, rgba(6,96,112,0.12) 0%, rgba(20,159,184,0.05) 40%, transparent 70%)',
            filter: 'blur(50px)',
            animation: 'brandNebulaFloat 18s ease-in-out infinite',
          }}
        />
        {/* Accent Nebula glow — enhanced */}
        <div
          className="absolute bottom-0 left-1/4 w-[350px] h-[350px] rounded-full"
          style={{
            background: 'radial-gradient(circle at 60% 50%, rgba(6,96,112,0.08) 0%, rgba(6,96,112,0.03) 40%, transparent 70%)',
            filter: 'blur(45px)',
            animation: 'nebulaFloat 14s ease-in-out infinite',
          }}
        />
        {/* Creative accent additions */}
        <div className="accent-glow-orb w-[160px] h-[160px] top-[8%] left-[15%]" style={{ animationDelay: '3s' }} />
        <div className="accent-cosmic-dust" />
        <div className="accent-energy-swirl w-[280px] h-[280px] top-[20%] left-[60%]" style={{ animationDuration: '22s', opacity: 0.3 }} />
        <div className="accent-light-streak top-[60%] right-[15%]" style={{ animationDelay: '2s', width: '170px' }} />
        <motion.div
          className="absolute inset-0 bg-gradient-to-tr from-brand/[0.03] via-transparent to-brand/[0.06]"
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          style={{ backgroundSize: '200% 200%' }}
        />
      </div>

      {/* Breathing glow */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] md:w-[700px] md:h-[700px] rounded-full bg-brand/[0.05] blur-[100px]"
        animate={{
          opacity: [0.3, 0.7, 0.3],
          scale: [0.95, 1.05, 0.95],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Floating diamond decorations */}
      <motion.div
        className="absolute top-[15%] left-[10%] text-brand/10"
        animate={{ y: [-10, 10, -10], rotate: [0, 180, 360] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Diamond className="w-8 h-8" />
      </motion.div>
      <motion.div
        className="absolute top-[25%] right-[12%] text-brand/8"
        animate={{ y: [8, -8, 8], rotate: [360, 180, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Diamond className="w-6 h-6" />
      </motion.div>
      <motion.div
        className="absolute bottom-[20%] left-[18%] text-brand/6"
        animate={{ y: [-6, 12, -6], rotate: [0, -180, -360] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Diamond className="w-10 h-10" />
      </motion.div>
      <motion.div
        className="absolute bottom-[30%] right-[8%] text-brand/10"
        animate={{ y: [12, -4, 12], rotate: [180, 360, 540] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Diamond className="w-5 h-5" />
      </motion.div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          className="text-center max-w-3xl mx-auto"
        >
          {/* Badge — standalone accent, eye-catching */}
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-accent-500/60 bg-accent-500/22 text-accent-400 text-xs font-bold tracking-widest uppercase mb-8" style={{ boxShadow: '0 0 24px rgba(6,96,112,0.3), 0 2px 14px rgba(6,96,112,0.2)' }}>
            <EditableText contentKey="cta.badge" fallback={t('cta.badge')} />
          </span>

          {/* Heading */}
          <h2 className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight ${isLight ? 'text-foreground' : 'text-white'} mb-4 font-[family-name:var(--font-heading)]`}>
            <EditableText contentKey="cta.title1" fallback={t('cta.title1')} />
            {' '}
            <EditableText contentKey="cta.title2" fallback={t('cta.title2')} className="text-gradient-animated" />
          </h2>
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="accent-shimmer-bar w-12" />
            <div className="accent-diamond" />
            <div className="accent-shimmer-bar w-12" />
          </div>

          {/* Description */}
          <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto leading-relaxed mb-10">
            <EditableText contentKey="cta.description" fallback={t('cta.description')} multiline />
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={buildLocalizedPath('/contact', lang)}
              className="inline-flex items-center justify-center gap-2 btn-premium rounded-full px-8 h-12 text-sm font-medium w-full sm:w-auto"
            >
              <EditableText contentKey="cta.ctaPrimary" fallback={t('cta.ctaPrimary')} />
              <ArrowRight className="w-4 h-4 ms-1" />
            </Link>
            <a
              href={APP_CONFIG.social.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full px-8 h-12 text-sm font-semibold border border-accent-500/60 text-accent-400 hover:bg-accent-500/22 hover:border-accent-500/80 hover:text-accent-300 w-full sm:w-auto accent-hover-smooth" style={{ boxShadow: '0 0 18px rgba(6,96,112,0.2)' }}
            >
              <Phone className="w-4 h-4 me-2" />
              <EditableText contentKey="cta.ctaSecondary" fallback={t('cta.ctaSecondary')} />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}