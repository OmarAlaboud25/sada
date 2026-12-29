'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useTheme } from '@/lib/theme-provider'

/* ═══════════════════════════════════════════════════════════
   CinematicEffects — Global atmospheric effects layer
   
   Features:
   - Subtle floating brand particles across all pages
   - Atmospheric gradient overlays (dark vignette)
   - Scroll-triggered depth effects
   
   NOTE: Mouse glow effect moved to dedicated MouseGlow component
   for better performance and multi-layered visual quality.
   ═══════════════════════════════════════════════════════════ */

// Seeded deterministic pseudo-random number generator (LCG)
// Identical output on server and client — no hydration mismatch.
function createSeededRng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    return (s >>> 0) / 0xffffffff
  }
}

interface ParticleData {
  id: number
  delay: number
  duration: number
  startX: number
  startY: number
  // Pre-computed x drift keyframes so BrandParticle doesn't call Math.random()
  driftX1: number
  driftX2: number
  driftX3: number
  // Pre-computed size so BrandParticle doesn't call Math.random()
  size: number
}

// Generate particle data once at module level with a fixed seed.
// Values are stable across server and client — no hydration mismatch.
const PARTICLES: ParticleData[] = (() => {
  const rng = createSeededRng(0xcafebabe)
  return Array.from({ length: 12 }, (_, i) => ({
    id: i,
    delay: rng() * 7,
    duration: 5 + rng() * 6,
    startX: rng() * 100,
    startY: 40 + rng() * 60,
    driftX1: rng() * 20 - 10,
    driftX2: rng() * 30 - 15,
    driftX3: rng() * 10 - 5,
    size: 2 + rng() * 3,
  }))
})()

const getGradientClassName = (isLight: boolean) =>
  isLight
    ? 'bg-gradient-to-b from-[var(--hero-light-base)]/20 to-transparent'
    : 'bg-gradient-to-b from-black/20 to-transparent'

// Floating brand dust particle — all values received as props (no internal Math.random)
function BrandParticle({
  delay, duration, startX, startY, driftX1, driftX2, driftX3, size, isLight,
}: ParticleData & { isLight: boolean }) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        width: size,
        height: size,
        left: `${startX}%`,
        top: `${startY}%`,
        background: isLight
          ? `radial-gradient(circle, rgba(var(--brand-500-rgb),0.4) 0%, rgba(var(--brand-500-rgb),0.08) 70%, transparent 100%)`
          : `radial-gradient(circle, rgba(var(--brand-500-rgb),0.6) 0%, rgba(var(--brand-500-rgb),0.1) 70%, transparent 100%)`,
        boxShadow: isLight ? '0 0 3px rgba(var(--brand-500-rgb),0.15)' : '0 0 4px rgba(var(--brand-500-rgb),0.3)',
      }}
      animate={{
        y: [0, -40, -80, -40, 0],
        x: [0, driftX1, driftX2, driftX3, 0],
        opacity: [0, 0.6, 0.8, 0.4, 0],
        scale: [0.5, 1, 1.2, 0.8, 0.5],
      }}
      transition={{
        duration: duration,
        repeat: Infinity,
        delay: delay,
        ease: 'easeInOut',
      }}
    />
  )
}

export default function CinematicEffects() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll()
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const vignetteOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.3, 0.5, 0.7])

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      setMounted(true)
      setIsMobile(window.innerWidth < 768)
    })

    const handleResize = () => setIsMobile(window.innerWidth < 768)
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateReducedMotion = () => setPrefersReducedMotion(mediaQuery.matches)

    updateReducedMotion()
    mediaQuery.addEventListener?.('change', updateReducedMotion)
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(frameId)
      mediaQuery.removeEventListener?.('change', updateReducedMotion)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const isLight = mounted && theme === 'light'
  const shouldRenderParticles = mounted && !isMobile && !prefersReducedMotion
  const particles = useMemo(() => (shouldRenderParticles ? PARTICLES : []), [shouldRenderParticles])

  return (
    <div ref={containerRef} className="fixed inset-0 pointer-events-none z-[1]" aria-hidden="true">
      {shouldRenderParticles && particles.map((p) => (
        <BrandParticle key={p.id} {...p} isLight={isLight} />
      ))}

      <motion.div
        className="absolute inset-0"
        style={{
          opacity: vignetteOpacity,
          background: isLight
            ? 'radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.03) 100%)'
            : 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)',
        }}
      />

      <div className={`absolute inset-x-0 top-0 h-24 ${getGradientClassName(isLight)}`} />
      <div className={`absolute inset-x-0 bottom-0 h-24 ${isLight ? 'bg-gradient-to-t from-[var(--hero-light-base)]/20 to-transparent' : 'bg-gradient-to-t from-black/20 to-transparent'}`} />
    </div>
  )
}
