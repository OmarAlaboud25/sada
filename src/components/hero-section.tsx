'use client'

import { useRef, useEffect, useState, useMemo } from 'react'
import Image from 'next/image'
import { motion, type Easing, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, ArrowDownRight, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/lib/theme-provider'
import { useT } from '@/lib/i18n'
import { APP_CONFIG } from '@/lib/config'
import EditableText from '@/components/editable-text'
import EditableAction from '@/components/editable-action'

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const { theme: rawTheme, resolvedTheme } = useTheme()
  const theme = rawTheme === 'system' ? resolvedTheme : rawTheme
  const [mounted, setMounted] = useState(false)
  const [isHeroVisible, setIsHeroVisible] = useState(false)
  const [isVideoReady, setIsVideoReady] = useState(false)
  const [videoLoadFailed, setVideoLoadFailed] = useState(false)
  const [loadedPosters, setLoadedPosters] = useState({ light: false, dark: false })
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [isLowPowerDevice, setIsLowPowerDevice] = useState(false)
  const [dynamicStats, setDynamicStats] = useState({ projects: 300, clients: 14, teamMembers: 10, years: 5 })
  const { t, lang } = useT()

  useEffect(() => {
    const mountId = requestAnimationFrame(() => {
      setMounted(true)
    })

    return () => {
      cancelAnimationFrame(mountId)
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const preloadPoster = (src: string, key: 'light' | 'dark') => {
      const image = new window.Image()
      image.src = src
      image.onload = () => {
        setLoadedPosters((prev) => ({ ...prev, [key]: true }))
      }
      image.onerror = () => {
        setLoadedPosters((prev) => ({ ...prev, [key]: true }))
      }
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateReducedMotion = () => setPrefersReducedMotion(mediaQuery.matches)

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    const lowBandwidth = Boolean(connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType ?? ''))
    const lowCpu = typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4
    const lowMemory = typeof navigator !== 'undefined' && 'deviceMemory' in navigator && typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === 'number' && (navigator as Navigator & { deviceMemory?: number }).deviceMemory! < 4
    const preferencesFrame = requestAnimationFrame(() => {
      setIsLowPowerDevice(lowBandwidth || lowCpu || lowMemory)
      updateReducedMotion()
    })
    mediaQuery.addEventListener?.('change', updateReducedMotion)

    preloadPoster('/hero-light.png', 'light')
    preloadPoster('https://res.cloudinary.com/ladqg1fb/image/upload/f_auto/q_auto/hero-dark-poster.png', 'dark')

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries
        setIsHeroVisible(entry?.isIntersecting ?? false)
      },
      { threshold: 0.15 }
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => {
      cancelAnimationFrame(preferencesFrame)
      mediaQuery.removeEventListener?.('change', updateReducedMotion)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!mounted) return

    if (theme === 'dark' && !prefersReducedMotion && !isLowPowerDevice && isHeroVisible) {
      const frame = requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.currentTime = 0
        }
      })
      return () => cancelAnimationFrame(frame)
    }

    if (videoRef.current) {
      videoRef.current.pause()
      videoRef.current.currentTime = 0
    }
  }, [mounted, theme, prefersReducedMotion, isLowPowerDevice, isHeroVisible])

  const activeTheme = theme ?? 'dark'
  const isLight = mounted && activeTheme === 'light'
  const shouldRenderVideo = mounted && activeTheme === 'dark' && !prefersReducedMotion && !videoLoadFailed && !isLowPowerDevice && isHeroVisible
  const videoSrc = 'https://cdn.rapidfile.cc/O6za3999nm/hero-dark.mp4'
  const posterSrc = isLight ? '/hero-light.png' : 'https://res.cloudinary.com/ladqg1fb/image/upload/f_auto/q_auto/hero-dark-poster.png'
  const posterIsReady = isLight ? loadedPosters.light : loadedPosters.dark

  useEffect(() => {
    const id = requestAnimationFrame(() => setIsVideoReady(false))
    return () => cancelAnimationFrame(id)
  }, [theme])

  const handleVideoReady = () => {
    setIsVideoReady(true)
  }

  const handleVideoError = () => {
    setVideoLoadFailed(true)
    setIsVideoReady(false)
  }

  useEffect(() => {
    if (!shouldRenderVideo && videoRef.current) {
      videoRef.current.pause()
      videoRef.current.currentTime = 0
      setIsVideoReady(false)
    }
  }, [shouldRenderVideo])

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  const contentY = useTransform(scrollYProgress, [0, 1], [0, -80])
  const bgScale = useTransform(scrollYProgress, [0, 0.5], [1, 1.08])
  const bgOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Deterministic particles to avoid hydration mismatch
  const particles = useMemo(() => prefersReducedMotion ? [] :
    Array.from({ length: 15 }, (_, i) => ({
      id: i,
      size: 1.5 + (i % 4) * 1.2,
      left: 10 + ((i * 31) % 80),
      top: 5 + ((i * 19) % 90),
      delay: (i % 7) * 1.1,
      duration: 5 + (i % 6) * 1.2,
      driftX: ((i % 2 === 0) ? 1 : -1) * (5 + (i % 5) * 2.5),
      driftY: -(12 + (i % 4) * 7),
    })),
    [prefersReducedMotion]
  )

  // Stagger animation variants
  const containerVariants = prefersReducedMotion ? {
    hidden: { opacity: 1 },
    visible: { opacity: 1 },
  } : {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.3,
      },
    },
  }

  const defaultEase: Easing = [0.25, 0.46, 0.45, 0.94]

  const itemVariants = prefersReducedMotion ? {
    hidden: { opacity: 1, y: 0 },
    visible: { opacity: 1, y: 0 },
  } : {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: defaultEase },
    },
  }

  const fadeUpSlow = prefersReducedMotion ? {
    hidden: { opacity: 1, y: 0 },
    visible: { opacity: 1, y: 0 },
  } : {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1, ease: defaultEase },
    },
  }

  useEffect(() => {
    fetch('/api/stats/public')
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data?.stats) setDynamicStats(data.stats) })
      .catch(() => undefined)
  }, [])

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden"
    >
      {/* ═══ FULL-BLEED Crystal Background Video ═══ */}
      <motion.div
        className="absolute inset-0 z-0"
        style={{ scale: prefersReducedMotion ? 1 : bgScale, opacity: prefersReducedMotion ? 1 : bgOpacity }}
      >
        {/* Video background with mouse parallax wrapper */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Fallback image — shown immediately */}
          <Image
            src={posterSrc}
            alt={t('hero.bgAlt')}
            fill
            priority
            sizes="100vw"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-450 ease-in-out"
            style={{ opacity: isVideoReady || !posterIsReady ? 0 : 1 }}
          />

          {/* Looping cinematic video background — fades in when ready */}
          {shouldRenderVideo && (
            <motion.video
              ref={videoRef}
              src={videoSrc}
              poster={posterSrc}
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              onCanPlay={handleVideoReady}
              onLoadedData={handleVideoReady}
              onError={handleVideoError}
              className="absolute inset-0 w-full h-full object-cover object-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: isVideoReady ? 1 : 0 }}
              transition={{ duration: 0.45, ease: 'easeInOut' }}
            />
          )}
        </div>

        {/* Cinematic overlay for readability and depth */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: isLight ? 'rgba(var(--hero-light-rgb, 250,250,248), 0.65)' : 'rgba(0,0,0,0.1)' }}
        />

        {/* Bottom fade gradient overlay */}
        <div
          className="absolute inset-x-0 bottom-0 h-56 pointer-events-none"
          style={{
            background: isLight
              ? 'linear-gradient(to top, rgba(var(--hero-light-rgb, 250,250,248), 1), rgba(var(--hero-light-rgb, 250,250,248), 0.72), transparent)'
              : 'linear-gradient(to top, rgba(var(--hero-dark-wash-rgb, 2,2,2), 1), rgba(var(--hero-dark-wash-rgb, 2,2,2), 0.62), transparent)',
          }}
        />

        {/* ═══ Atmospheric Effects — Light Mode: Subtle vignette, Dark Mode: Full ═══ */}
        {isLight && (
          <>
            {/* Light mode: top vignette for reduced brightness */}
            <div
              className="absolute inset-x-0 top-0 h-36"
              style={{ background: 'linear-gradient(to bottom, rgba(var(--hero-light-rgb, 250,250,248), 0.5), rgba(var(--hero-light-rgb, 250,250,248), 0.15), transparent)' }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-48"
              style={{ background: 'linear-gradient(to top, rgba(var(--hero-light-rgb, 250,250,248), 1), rgba(var(--hero-light-rgb, 250,250,248), 0.5), transparent)' }}
            />
            {/* Light mode: subtle side vignettes for depth */}
            <div
              className="absolute inset-y-0 left-0 w-24"
              style={{ background: 'linear-gradient(to right, rgba(var(--hero-light-rgb, 250,250,248), 0.4), transparent)' }}
            />
            <div
              className="absolute inset-y-0 right-0 w-24"
              style={{ background: 'linear-gradient(to left, rgba(var(--hero-light-rgb, 250,250,248), 0.4), transparent)' }}
            />
          </>
        )}
        {!isLight && (
          <>
            {/* Dark mode: deep cinematic wash */}
            <div className="absolute inset-0 bg-[var(--hero-dark-wash)]/60" />
            {/* Brand atmospheric haze */}
            <div
              className="absolute inset-0"
              style={{
                background: 'radial-gradient(ellipse at 50% 45%, rgba(var(--brand-500-rgb),0.07) 0%, rgba(var(--brand-500-rgb),0.02) 40%, transparent 70%)',
              }}
            />
            {/* Cinematic light bloom — center glow */}
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                width: 'clamp(400px, 60vw, 900px)',
                height: 'clamp(400px, 60vw, 900px)',
                background: 'radial-gradient(circle, rgba(var(--brand-500-rgb),0.1) 0%, rgba(var(--brand-500-rgb),0.03) 35%, transparent 65%)',
                filter: 'blur(50px)',
                animation: 'glowBreath 7s ease-in-out infinite',
              }}
            />
            {/* Top vignette */}
            <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/80 via-black/30 to-transparent" />
            {/* Bottom vignette */}
            <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[var(--hero-dark-wash)] via-black/60 to-transparent" />
            {/* Side vignettes */}
            <div className="absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-black/60 to-transparent" />
            <div className="absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-black/60 to-transparent" />
            {/* Subtle grid texture */}
            <div
              className="absolute inset-0 opacity-[0.015]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(var(--brand-500-rgb),0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--brand-500-rgb),0.3) 1px, transparent 1px)',
                backgroundSize: '80px 80px',
              }}
            />
          </>
        )}
      </motion.div>

      {/* ═══ Accent Nebulae — Creative cosmic glow layer ═══ */}
      <div className="absolute inset-0 z-[1] pointer-events-none overflow-hidden">
        {/* Primary accent nebula — top right */}
        <div
          className="absolute -top-20 -right-20 w-[400px] h-[400px] rounded-full"
          style={{
            background: 'radial-gradient(circle at 30% 40%, rgba(6,96,112,0.10) 0%, rgba(6,96,112,0.04) 40%, transparent 70%)',
            filter: 'blur(60px)',
            animation: 'nebulaFloat 12s ease-in-out infinite',
          }}
        />
        {/* Brand nebula — bottom left */}
        <div
          className="absolute -bottom-32 -left-20 w-[350px] h-[350px] rounded-full"
          style={{
            background: 'radial-gradient(circle at 60% 50%, rgba(6,96,112,0.10) 0%, rgba(20,159,184,0.04) 40%, transparent 70%)',
            filter: 'blur(50px)',
            animation: 'brandNebulaFloat 15s ease-in-out infinite',
          }}
        />
        {/* Secondary accent orb — mid left, smaller */}
        <div className="accent-glow-orb w-[180px] h-[180px] top-[30%] left-[5%]" style={{ animationDelay: '3s' }} />
        {/* Tertiary accent orb — bottom right, subtle */}
        <div className="accent-glow-orb w-[120px] h-[120px] bottom-[15%] right-[10%]" style={{ animationDelay: '7s', animationDuration: '14s' }} />
      </div>

      {/* ═══ Accent Energy Swirls — Cosmic portal effect ═══ */}
      <div className="absolute inset-0 z-[1] pointer-events-none overflow-hidden">
        <div className="accent-energy-swirl w-[300px] h-[300px] top-[10%] right-[15%]" style={{ animationDuration: '25s', opacity: 0.5 }} />
        <div className="accent-energy-swirl w-[200px] h-[200px] bottom-[20%] left-[10%]" style={{ animationDuration: '18s', animationDirection: 'reverse', opacity: 0.35, borderWidth: '1.5px', borderTopColor: 'rgba(6,96,112,0.1)', borderLeftColor: 'rgba(6,96,112,0.05)' }} />
        <div className="accent-energy-swirl w-[160px] h-[160px] top-[55%] right-[30%]" style={{ animationDuration: '22s', opacity: 0.25, borderRightColor: 'rgba(6,96,112,0.1)' }} />
      </div>

      {/* ═══ Accent Cosmic Dust — Scattered sparkle particles ═══ */}
      <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden accent-cosmic-dust" />

      {/* ═══ Accent Light Streaks — Subtle diagonal light rays ═══ */}
      <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden">
        <div className="accent-light-streak top-[25%] right-[20%]" style={{ width: '180px', animationDelay: '1s' }} />
        <div className="accent-light-streak top-[60%] left-[15%]" style={{ width: '140px', animationDelay: '5s', animationDuration: '10s' }} />
      </div>

      {/* ═══ Floating Atmospheric Particles ═══ */}
      <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden">
        {particles.map((p) => (
          <motion.div
            key={`particle-${p.id}`}
            className="absolute rounded-full"
            style={{
              width: p.size,
              height: p.size,
              left: `${p.left}%`,
              top: `${p.top}%`,
                background: isLight
                ? `radial-gradient(circle, rgba(var(--brand-500-rgb),0.45) 0%, rgba(var(--brand-500-rgb),0.08) 70%, transparent 100%)`
                : `radial-gradient(circle, rgba(var(--brand-500-rgb),0.55) 0%, rgba(var(--brand-500-rgb),0.1) 70%, transparent 100%)`,
              boxShadow: isLight
                ? '0 0 3px rgba(var(--brand-500-rgb),0.15)'
                : '0 0 4px rgba(var(--brand-500-rgb),0.25)',
            }}
            animate={{
              y: [0, p.driftY, 0],
              x: [0, p.driftX, 0],
              opacity: [0, 0.7, 0],
              scale: [0.4, 1, 0.4],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* ═══ Light Shimmer Sweep ═══ */}
      <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden">
        <motion.div
          className="absolute inset-0"
            style={{
            background: isLight
              ? 'linear-gradient(105deg, transparent 30%, rgba(var(--brand-500-rgb),0.04) 45%, rgba(255,255,250,0.08) 50%, rgba(var(--brand-500-rgb),0.04) 55%, transparent 70%)'
              : 'linear-gradient(105deg, transparent 30%, rgba(var(--brand-500-rgb),0.06) 45%, rgba(255,255,255,0.04) 50%, rgba(var(--brand-500-rgb),0.06) 55%, transparent 70%)',
            filter: 'blur(20px)',
          }}
          animate={{ x: prefersReducedMotion ? '0%' : ['-120%', '120%'] }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'linear',
            delay: 3,
          }}
        />
      </div>

      {/* ═══ Hero Content — Bilingual Cinematic Layout ═══ */}
      <motion.div
        className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-8 lg:px-12"
        style={{ y: prefersReducedMotion ? 0 : contentY }}
      >
        <div className="flex flex-col items-center justify-center min-h-screen pt-24 pb-28 text-center">
          <motion.div
            className="w-full max-w-4xl mx-auto"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >

            {/* ═══ SADA Label ═══ */}
            <motion.div variants={itemVariants} className="mb-6 sm:mb-8">
              <span
                className="relative inline-flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-[0.35em] uppercase px-4 py-2 rounded-full text-white shadow-lg accent-gradient-border"
                style={{
                  background: 'linear-gradient(135deg, rgba(6,96,112,0.85) 0%, rgba(6,96,112,0.95) 50%, rgba(20,159,184,0.85) 100%)',
                  boxShadow: '0 4px 20px rgba(6,96,112,0.35), 0 0 40px rgba(6,96,112,0.10)',
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <EditableText contentKey="hero.badge" fallback={t('hero.badge')} />
              </span>
            </motion.div>

            {/* ═══ Main Heading ═══ */}
            {lang === 'ar' ? (
              <motion.h1
                variants={fadeUpSlow}
                className="font-[family-name:var(--font-tajawal)] text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.3] mb-4 sm:mb-6"
                dir="rtl"
                lang="ar"
              >
                <EditableText contentKey="hero.heading" fallback={t('hero.headingAr')} className={isLight ? 'text-brand-950' : 'text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]'} />
                <EditableText contentKey="hero.headingHighlight" fallback={t('hero.headingHighlightAr')} className="text-gradient-animated" />
              </motion.h1>
            ) : (
              <motion.h1
                variants={fadeUpSlow}
                className="font-[family-name:var(--font-outfit)] text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.3] mb-4 sm:mb-6"
              >
                <EditableText contentKey="hero.heading.en" fallback="WE CRAFT" className={isLight ? 'text-brand-950' : 'text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]'} />
                {' '}
                <EditableText contentKey="hero.headingHighlight.en" fallback="EXPERIENCES" className="text-gradient-animated" />
                {' '}
                <EditableText contentKey="hero.headingEnd.en" fallback="THAT MATTER" className={isLight ? 'text-brand-950' : 'text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]'} />
              </motion.h1>
            )}

            {/* ═══ Subtitle ═══ */}
            {lang === 'ar' ? (
              <motion.div
                variants={itemVariants}
                className="font-[family-name:var(--font-tajawal)] text-base sm:text-lg md:text-xl lg:text-2xl leading-relaxed mb-3 sm:mb-4 space-y-1"
                dir="rtl"
                lang="ar"
              >
                <p className={isLight ? 'font-light text-brand-950/80' : 'font-light text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]'}>
                  <EditableText contentKey="hero.subtitle" fallback={t('hero.subtitleAr1')} multiline />
                </p>
                <p className={isLight ? 'text-brand-950 font-medium' : 'text-white font-medium drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]'}>
                  <EditableText contentKey="hero.subtitle2" fallback={t('hero.subtitleAr2')} />
                  {' '}
                  <EditableText contentKey="hero.subtitleHighlight" fallback={t('hero.subtitleAr2Highlight')} className="text-gradient-animated font-bold" />
                </p>
              </motion.div>
            ) : (
              <motion.p
                variants={itemVariants}
                className={`font-[family-name:var(--font-outfit)] text-sm sm:text-base md:text-lg ${isLight ? 'text-brand-800' : 'text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]'} max-w-2xl mx-auto leading-relaxed mb-8 sm:mb-10`}
              >
                <EditableText contentKey="hero.subtitle" fallback={t('hero.subtitleAr1')} multiline />
              </motion.p>
            )}

            {/* ═══ Brand Divider with Accent Shimmer ═══ */}
            <motion.div
              variants={itemVariants}
              className="flex items-center justify-center gap-4 my-6 sm:my-8"
            >
              <div className="h-px flex-1 max-w-[80px] accent-shimmer-bar" />
              <div className="accent-diamond" />
              <div className="h-px flex-1 max-w-[80px] accent-shimmer-bar" />
            </motion.div>

            {/* ═══ Arabic Tagline ═══ */}
            {lang === 'ar' && (
              <motion.h2
                variants={fadeUpSlow}
                className="font-[family-name:var(--font-tajawal)] text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold leading-[1.3] mb-3 sm:mb-4"
                dir="rtl"
                lang="ar"
              >
                <EditableText contentKey="hero.tagline" fallback={t('hero.tagline')} className={isLight ? 'text-brand-950' : 'text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]'} />
                {' '}
                <EditableText contentKey="hero.taglineHighlight" fallback={t('hero.taglineHighlight')} className="text-gradient-animated" />
              </motion.h2>
            )}

            {/* ═══ CTA Buttons */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4"
            >
              <EditableAction contentKey="hero.ctaPrimary" fallback={t('hero.ctaPrimary')} className="w-full sm:w-auto">
                {(label) => (
                  <Button
                    onClick={() => scrollToSection('portfolio')}
                    className="w-full sm:w-auto min-h-[44px] text-white font-semibold px-8 py-3 rounded-lg btn-premium group"
                    size="lg"
                  >
                    {label}
                    <ArrowRight className="size-4 ms-1.5 transition-transform group-hover:translate-x-1" />
                  </Button>
                )}
              </EditableAction>
              <EditableAction contentKey="hero.ctaSecondary" fallback={t('hero.ctaSecondary')} className="w-full sm:w-auto">
                {(label) => (
                  <Button
                    onClick={() => { window.location.href = '/contact' }}
                    variant="outline"
                    className={`w-full sm:w-auto min-h-[44px] font-semibold px-8 py-3 rounded-lg group accent-hover-smooth ${
                      isLight
                        ? 'border-accent-500/50 text-accent-500 hover:bg-accent-500/12 hover:border-accent-500/70'
                        : 'border-accent-500/40 text-accent-400 hover:bg-accent-500/12 hover:border-accent-500/60'
                    }`}
                    style={{ boxShadow: '0 0 10px rgba(6,96,112,0.1)' }}
                    size="lg"
                  >
                    {label}
                    <ArrowDownRight className="size-4 ms-1.5 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                  </Button>
                )}
              </EditableAction>
            </motion.div>

            {/* ═══ Stats Row ═══ */}
            <motion.div
              variants={itemVariants}
              className={`mt-10 sm:mt-14 mx-auto grid w-full max-w-2xl grid-cols-3 items-center rounded-2xl border px-3 py-4 sm:px-8 sm:py-5 backdrop-blur-md shadow-sm ${
                isLight
                  ? 'border-brand/20 bg-brand/[0.06]'
                  : 'border-white/[0.1] bg-white/[0.05]'
              }`}
            >
              {[
                { value: `${dynamicStats.projects}+`, label: t('hero.statProjects'), key: 'hero.statProjects' },
                { value: `${dynamicStats.clients}`, label: t('hero.statClients'), key: 'hero.statClients' },
                { value: `${dynamicStats.years}`, label: t('hero.statYears'), key: 'hero.statYears' },
              ].map((stat, index) => (
                <div key={stat.label} className="relative min-w-0 px-1 py-1 text-center sm:px-4">
                  <div className={`text-2xl sm:text-3xl md:text-4xl font-bold font-[family-name:var(--font-outfit)] ${isLight ? 'text-brand-950' : 'text-white'}`}>
                    {stat.value}
                  </div>
                  <div className={`mt-1 text-xs leading-tight sm:text-sm ${isLight ? 'text-brand-800/80' : 'text-brand/75'}`}>
                    <EditableText contentKey={stat.key} fallback={stat.label} />
                  </div>
                  {index < 2 && (
                    <div className={`absolute end-0 top-1/2 hidden h-8 w-px -translate-y-1/2 sm:block ${isLight ? 'bg-brand/20' : 'bg-white/15'}`} />
                  )}
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* ═══ Scroll Indicator ═══ */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <motion.div
          className={`w-5 h-8 rounded-full border flex justify-center pt-1.5 ${
            isLight ? 'border-brand/30' : 'border-brand/20'
          }`}
          animate={{ y: prefersReducedMotion ? 0 : [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <motion.div
            className={`w-1 h-1.5 rounded-full ${
              isLight ? 'bg-brand-800/60' : 'bg-brand/50'
            }`}
            animate={{ opacity: prefersReducedMotion ? 1 : [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>
      </motion.div>
    </section>
  )
}
