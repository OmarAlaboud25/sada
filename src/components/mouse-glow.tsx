'use client'

import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/lib/theme-provider'

/* ═══════════════════════════════════════════════════════════
   MouseGlow — Premium cursor glow effect
   
   Multi-layered luminous glow that follows the cursor:
   - Tiny bright core dot at exact cursor position
   - Inner radiant brand glow ring
   - Middle warm brand halo
   - Outer soft diffuse atmospheric glow
   - Sparkle trail effect on movement
   
   Theme-aware: brighter in dark mode, subtler in light mode
   Uses refs + rAF for 60fps smooth animation without React re-renders
   ═══════════════════════════════════════════════════════════ */

export default function MouseGlow() {
  const { theme } = useTheme()
  const isLight = theme === 'light'
  const [mounted, setMounted] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  const cursorRef = useRef<HTMLDivElement>(null)
  const glowInnerRef = useRef<HTMLDivElement>(null)
  const glowMiddleRef = useRef<HTMLDivElement>(null)
  const glowOuterRef = useRef<HTMLDivElement>(null)
  const sparkleContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      setMounted(true)
      setIsMobile(window.innerWidth < 768)
    })

    const resizeHandler = () => setIsMobile(window.innerWidth < 768)
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateReducedMotion = () => setPrefersReducedMotion(mediaQuery.matches)

    updateReducedMotion()
    mediaQuery.addEventListener?.('change', updateReducedMotion)
    window.addEventListener('resize', resizeHandler)

    return () => {
      cancelAnimationFrame(frameId)
      mediaQuery.removeEventListener?.('change', updateReducedMotion)
      window.removeEventListener('resize', resizeHandler)
    }
  }, [])

  // Animation state refs
  const posRef = useRef({ x: -200, y: -200 })
  const targetRef = useRef({ x: -200, y: -200 })
  const velocityRef = useRef({ x: 0, y: 0 })
  const lastSparkleTimeRef = useRef(0)
  const rafRef = useRef<number>(0)
  const isVisibleRef = useRef(false)
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastCleanupTimeRef = useRef(0)

  // Spawn a sparkle particle at given position
  function spawnSparkle(x: number, y: number, speed: number) {
    if (!sparkleContainerRef.current) return
    const sparkle = document.createElement('div')
    const size = 2 + Math.random() * 4
    const angle = Math.random() * Math.PI * 2
    const distance = 10 + Math.random() * 20
    const offsetX = Math.cos(angle) * distance
    const offsetY = Math.sin(angle) * distance

    sparkle.dataset.sparkle = String(Date.now())
    sparkle.style.cssText = `
      position: fixed;
      left: ${x + offsetX}px;
      top: ${y + offsetY}px;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 9998;
      background: radial-gradient(circle, rgba(var(--brand-500-rgb),0.9) 0%, rgba(var(--brand-500-rgb),0.4) 50%, transparent 100%);
      box-shadow: 0 0 ${size * 2}px rgba(var(--brand-500-rgb),0.5), 0 0 ${size * 4}px rgba(var(--brand-500-rgb),0.2);
    `
    sparkle.style.opacity = '0'
    if (sparkleContainerRef.current.children.length >= 24) {
      sparkleContainerRef.current.firstElementChild?.remove()
    }
    sparkleContainerRef.current.appendChild(sparkle)
  }

  // Main animation loop
  function animate() {
    const pos = posRef.current
    const target = targetRef.current
    const velocity = velocityRef.current

    // Smooth interpolation (lerp) for organic feel
    const ease = 0.12
    const newX = pos.x + (target.x - pos.x) * ease
    const newY = pos.y + (target.y - pos.y) * ease

    // Track velocity for dynamic effects
    velocity.x = newX - pos.x
    velocity.y = newY - pos.y
    const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y)

    pos.x = newX
    pos.y = newY

    // Update core dot position (snappy, follows cursor directly)
    if (cursorRef.current) {
      cursorRef.current.style.transform = `translate(${target.x - 4}px, ${target.y - 4}px)`
    }

    // Update glow layers (smooth follow with lerp)
    if (glowInnerRef.current) {
      glowInnerRef.current.style.transform = `translate(${newX - 60}px, ${newY - 60}px)`
      const innerIntensity = Math.min(1, 0.6 + speed * 0.04)
      glowInnerRef.current.style.opacity = String(innerIntensity)
    }

    if (glowMiddleRef.current) {
      glowMiddleRef.current.style.transform = `translate(${newX - 140}px, ${newY - 140}px)`
      const middleIntensity = Math.min(1, 0.5 + speed * 0.03)
      glowMiddleRef.current.style.opacity = String(middleIntensity)
    }

    if (glowOuterRef.current) {
      glowOuterRef.current.style.transform = `translate(${newX - 250}px, ${newY - 250}px)`
      const outerIntensity = Math.min(1, 0.35 + speed * 0.02)
      glowOuterRef.current.style.opacity = String(outerIntensity)
    }

    // Spawn sparkles on fast movement
    const now = Date.now()
    if (speed > 3 && now - lastSparkleTimeRef.current > 40) {
      lastSparkleTimeRef.current = now
      spawnSparkle(target.x, target.y, speed)
    }

    // Clean old sparkles less aggressively to reduce DOM churn.
    if (sparkleContainerRef.current && now - lastCleanupTimeRef.current > 200) {
      lastCleanupTimeRef.current = now
      const sparkles = sparkleContainerRef.current.querySelectorAll<HTMLElement>('[data-sparkle]')
      sparkles.forEach((s) => {
        const age = now - Number(s.dataset.sparkle)
        if (age > 800) s.remove()
      })
    }

    if (isVisibleRef.current) {
      rafRef.current = requestAnimationFrame(animate)
    } else {
      rafRef.current = 0
    }
  }

  useEffect(() => {
    if (!mounted || isMobile || prefersReducedMotion) return

    const startAnimationLoop = () => {
      if (rafRef.current) return
      rafRef.current = requestAnimationFrame(animate)
    }

    const handleMouseMove = (e: MouseEvent) => {
      targetRef.current = { x: e.clientX, y: e.clientY }

      // Show glow on first move
      if (!isVisibleRef.current) {
        isVisibleRef.current = true
        startAnimationLoop()
        if (cursorRef.current) cursorRef.current.style.opacity = '1'
        if (glowInnerRef.current) glowInnerRef.current.style.opacity = '0.6'
        if (glowMiddleRef.current) glowMiddleRef.current.style.opacity = '0.5'
        if (glowOuterRef.current) glowOuterRef.current.style.opacity = '0.35'
      }

      // Reset fade timer — hide after 3s of inactivity
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current)
      fadeTimerRef.current = setTimeout(() => {
        isVisibleRef.current = false
        if (cursorRef.current) cursorRef.current.style.opacity = '0'
        if (glowInnerRef.current) glowInnerRef.current.style.opacity = '0'
        if (glowMiddleRef.current) glowMiddleRef.current.style.opacity = '0'
        if (glowOuterRef.current) glowOuterRef.current.style.opacity = '0'
      }, 3000)
    }

    const handleMouseLeave = () => {
      isVisibleRef.current = false
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = 0
      }
      if (cursorRef.current) cursorRef.current.style.opacity = '0'
      if (glowInnerRef.current) glowInnerRef.current.style.opacity = '0'
      if (glowMiddleRef.current) glowMiddleRef.current.style.opacity = '0'
      if (glowOuterRef.current) glowOuterRef.current.style.opacity = '0'
    }

    const handleMouseEnter = () => {
      if (isVisibleRef.current) {
        startAnimationLoop()
        if (cursorRef.current) cursorRef.current.style.opacity = '1'
        if (glowInnerRef.current) glowInnerRef.current.style.opacity = '0.6'
        if (glowMiddleRef.current) glowMiddleRef.current.style.opacity = '0.5'
        if (glowOuterRef.current) glowOuterRef.current.style.opacity = '0.35'
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseleave', handleMouseLeave)
    document.addEventListener('mouseenter', handleMouseEnter)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('mouseenter', handleMouseEnter)
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = 0
      }
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current)
    }
  }, [mounted, isMobile, prefersReducedMotion])

  if (!mounted || isMobile || prefersReducedMotion) return null

  const coreColor = isLight ? 'rgba(var(--brand-500-rgb),0.9)' : 'rgba(var(--brand-500-rgb),0.95)'
  const coreGlow = isLight
    ? '0 0 6px rgba(var(--brand-500-rgb),0.6), 0 0 12px rgba(var(--brand-500-rgb),0.3)'
    : '0 0 8px rgba(var(--brand-500-rgb),0.8), 0 0 16px rgba(var(--brand-500-rgb),0.4), 0 0 24px rgba(var(--brand-500-rgb),0.15)'

  return (
    <>
      {/* ═══ Core Dot — Snappy, follows cursor directly ═══ */}
      <div
        ref={cursorRef}
        className="fixed pointer-events-none"
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: coreColor,
          boxShadow: coreGlow,
          zIndex: 9999,
          opacity: 0,
          transition: 'opacity 0.4s ease',
          willChange: 'transform',
        }}
      />

      {/* ═══ Inner Glow — Tight ring around cursor ═══ */}
      <div
        ref={glowInnerRef}
        className="fixed pointer-events-none"
        style={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: isLight
            ? 'radial-gradient(circle, rgba(var(--brand-500-rgb),0.12) 0%, rgba(var(--brand-500-rgb),0.06) 35%, rgba(var(--brand-500-rgb),0.02) 60%, transparent 80%)'
            : 'radial-gradient(circle, rgba(var(--brand-500-rgb),0.2) 0%, rgba(var(--brand-500-rgb),0.1) 35%, rgba(var(--brand-500-rgb),0.03) 60%, transparent 80%)',
          boxShadow: isLight
            ? '0 0 20px rgba(var(--brand-500-rgb),0.08), inset 0 0 20px rgba(var(--brand-500-rgb),0.04)'
            : '0 0 30px rgba(var(--brand-500-rgb),0.12), inset 0 0 30px rgba(var(--brand-500-rgb),0.06)',
          zIndex: 9997,
          opacity: 0,
          transition: 'opacity 0.5s ease',
          willChange: 'transform, opacity',
          filter: 'blur(2px)',
        }}
      />

      {/* ═══ Middle Halo — Warm brand aura ═══ */}
      <div
        ref={glowMiddleRef}
        className="fixed pointer-events-none"
        style={{
          width: 280,
          height: 280,
          borderRadius: '50%',
          background: isLight
            ? 'radial-gradient(circle, rgba(var(--brand-500-rgb),0.06) 0%, rgba(var(--brand-500-rgb),0.03) 30%, rgba(var(--brand-500-rgb),0.01) 55%, transparent 75%)'
            : 'radial-gradient(circle, rgba(var(--brand-500-rgb),0.1) 0%, rgba(var(--brand-500-rgb),0.05) 30%, rgba(var(--brand-500-rgb),0.015) 55%, transparent 75%)',
          boxShadow: isLight
            ? '0 0 40px rgba(var(--brand-500-rgb),0.04)'
            : '0 0 60px rgba(var(--brand-500-rgb),0.08), 0 0 100px rgba(var(--brand-500-rgb),0.03)',
          zIndex: 9996,
          opacity: 0,
          transition: 'opacity 0.6s ease',
          willChange: 'transform, opacity',
          filter: 'blur(8px)',
        }}
      />

      {/* ═══ Outer Glow — Atmospheric diffuse light ═══ */}
      <div
        ref={glowOuterRef}
        className="fixed pointer-events-none"
        style={{
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: isLight
            ? 'radial-gradient(circle, rgba(var(--brand-500-rgb),0.03) 0%, rgba(var(--brand-500-rgb),0.015) 30%, transparent 60%)'
            : 'radial-gradient(circle, rgba(var(--brand-500-rgb),0.06) 0%, rgba(var(--brand-500-rgb),0.025) 30%, transparent 60%)',
          zIndex: 9995,
          opacity: 0,
          transition: 'opacity 0.7s ease',
          willChange: 'transform, opacity',
          filter: 'blur(20px)',
        }}
      />

      {/* ═══ Sparkle Container — Trail particles on fast movement ═══ */}
      <div
        ref={sparkleContainerRef}
        className="fixed inset-0 pointer-events-none"
        style={{ zIndex: 9998 }}
      />
    </>
  )
}
