'use client'

import { motion, useInView } from 'framer-motion'
import { useRef, useEffect, useState } from 'react'
import { STATS_STATIC } from '@/lib/config'
import { useT } from '@/lib/i18n'
import EditableText from '@/components/editable-text'

function AnimatedCounter({ value, suffix, duration = 2.5 }: { value: number; suffix: string; duration?: number }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-50px' })

  useEffect(() => {
    if (!isInView) return
    let start = 0
    const increment = value / (duration * 60)
    const timer = setInterval(() => {
      start += increment
      if (start >= value) {
        setCount(value)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 1000 / 60)
    return () => clearInterval(timer)
  }, [isInView, value, duration])

  return (
    <span ref={ref} className="tabular-nums">
      {count}
      {suffix}
    </span>
  )
}

// Pre-computed deterministic dot positions and animation timings.
// Uses a seeded LCG so values are identical on server and client.
function createSeededRng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    return (s >>> 0) / 0xffffffff
  }
}

interface DotData {
  id: number
  top: string
  left: string
  duration: number
  delay: number
}

const DOTS: DotData[] = (() => {
  const rng = createSeededRng(0xbeefcafe)
  return Array.from({ length: 20 }, (_, i) => ({
    id: i,
    top: `${10 + rng() * 80}%`,
    left: `${5 + rng() * 90}%`,
    duration: 3 + rng() * 2,
    delay: rng() * 3,
  }))
})()

const getStatLabel = (label: string, t: (key: string) => string): string => {
  const map: Record<string, string> = {
    'Projects Delivered': t('stats.projectsDelivered'),
    'Active Clients': t('stats.activeClients'),
    'Team Members': t('stats.teamMembers'),
    'Years of Excellence': t('stats.yearsOfExcellence'),
  }
  return map[label] || label
}

export default function StatsSection() {
  const { t } = useT()
  const [mounted, setMounted] = useState(false)
  const [stats, setStats] = useState(STATS_STATIC as any)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    fetch('/api/stats/public')
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!data?.stats) return
        setStats([
          { label: 'Projects Delivered', value: 300, suffix: '+' },
          { label: 'Active Clients', value: data.stats.clients, suffix: '' },
          { label: 'Team Members', value: data.stats.teamMembers, suffix: '' },
          { label: 'Years of Excellence', value: 5, suffix: '' },
        ])
      })
      .catch(() => undefined)
  }, [])

  return (
    <section id="stats" className="relative py-20 md:py-28 overflow-hidden cinematic-section section-brand-depth brand-aurora-sweep">
      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-20" />

      {/* Dramatic background with creative nebulas */}
      <div className="absolute inset-0">
        {/* Center brand glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand/[0.06] rounded-full blur-[120px]" />
        {/* Secondary brand glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-brand/[0.08] rounded-full blur-[100px]" />
        {/* Accent creative nebula — enhanced warmth */}
        <div
          className="absolute bottom-10 right-1/4 w-[280px] h-[280px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(6,96,112,0.07) 0%, rgba(6,96,112,0.03) 40%, transparent 70%)',
            filter: 'blur(40px)',
            animation: 'nebulaFloat 16s ease-in-out infinite',
          }}
        />
        {/* Creative accent additions */}
        <div className="accent-glow-orb w-[140px] h-[140px] top-[15%] left-[8%]" style={{ animationDelay: '4s' }} />
        <div className="accent-cosmic-dust" />
        <div className="accent-energy-swirl w-[200px] h-[200px] top-[30%] right-[10%]" style={{ animationDuration: '20s', opacity: 0.2 }} />

        {/* Animated dots — rendered only after mount to prevent hydration mismatch */}
        <div className="absolute inset-0">
          {mounted && DOTS.map((dot) => (
            <motion.div
              key={dot.id}
              className="absolute w-1 h-1 bg-brand/20 rounded-full"
              style={{
                top: dot.top,
                left: dot.left,
              }}
              animate={{
                opacity: [0.2, 0.6, 0.2],
                scale: [1, 1.5, 1],
              }}
              transition={{
                duration: dot.duration,
                repeat: Infinity,
                delay: dot.delay,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

        {/* Shine sweep */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-brand/[0.04] to-transparent"
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear', repeatDelay: 4 }}
        />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="glass-strong crystal-card rounded-2xl p-4 sm:p-8 md:p-14 relative">
          <div className="accent-corner accent-corner-tr top-3 right-3 opacity-60" />
          <div className="accent-corner accent-corner-bl bottom-3 left-3 opacity-60" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.05 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, delay: index * 0.1, ease: [0.4, 0, 0.2, 1] }}
                className="text-center relative"
              >
                {/* Separator line (not on last item) */}
                {index < stats.length - 1 && (
                  <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 w-px h-12 bg-gradient-to-b from-transparent via-brand/20 to-transparent" />
                )}
                <div className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold text-brand mb-2 font-[family-name:var(--font-heading)]">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-muted-foreground text-xs sm:text-sm md:text-base">
                  <EditableText contentKey={`stats.${stat.label.toLowerCase().replace(/\s+/g, '-')}`} fallback={getStatLabel(stat.label, t)} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}