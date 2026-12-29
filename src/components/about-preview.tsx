'use client'

import { motion, type Easing, useInView } from 'framer-motion'
import { useRef, useEffect, useState } from 'react'
import Link from 'next/link'
import { Lightbulb, Award, Zap, ArrowRight, Target, Users, BriefcaseBusiness, CalendarDays } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath } from '@/lib/locale'
import { stats as staticStats } from '@/lib/data'
import EditableText from '@/components/editable-text'

function AnimatedCounter({ value, suffix, duration = 2 }: { value: number; suffix: string; duration?: number }) {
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

const defaultEase: Easing = [0.4, 0, 0.2, 1]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: defaultEase } },
}

const getStatLabel = (label: string, t: (key: string) => string): string => {
  const map: Record<string, string> = {
    'Projects Delivered': t('stats.projectsDelivered'),
    'Active Clients': t('stats.activeClients'),
    'Team Members': t('stats.teamMembers'),
    'Years of Excellence': t('stats.yearsOfExcellence'),
  }
  return map[label] || label
}

export default function AboutPreview() {
  const [mounted, setMounted] = useState(false)
  const [dynamicStats, setDynamicStats] = useState({ projects: 300, clients: 14, teamMembers: 10, years: 5 })
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  useEffect(() => {
    fetch('/api/stats/public')
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data?.stats) setDynamicStats(data.stats) })
      .catch(() => undefined)
  }, [])
  const stats = staticStats
  const { t, lang } = useT()

  const values = [
    {
      icon: Lightbulb,
      title: t('about.valueInnovation'),
      description: t('about.valueInnovationDesc'),
    },
    {
      icon: Award,
      title: t('about.valueExcellence'),
      description: t('about.valueExcellenceDesc'),
    },
    {
      icon: Zap,
      title: t('about.valueImpact'),
      description: t('about.valueImpactDesc'),
    },
  ]

  return (
    <section id="about" className="relative py-20 md:py-28 overflow-hidden cinematic-section section-brand-depth">
      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-20" />

      {/* Creative accent background touches */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="accent-glow-orb w-[170px] h-[170px] top-[8%] right-[6%]" style={{ animationDelay: '3s' }} />
        <div className="accent-glow-orb w-[120px] h-[120px] bottom-[30%] left-[5%]" style={{ animationDelay: '7s', animationDuration: '14s' }} />
        <div className="accent-cosmic-dust" />
        <div className="accent-energy-swirl w-[220px] h-[220px] bottom-[10%] right-[15%]" style={{ animationDuration: '24s', opacity: 0.25 }} />
      </div>

      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: defaultEase }}
          className="text-center mb-14 md:mb-20"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 text-brand text-xs font-medium tracking-widest uppercase mb-6">
            <EditableText contentKey="about.badge" fallback={t('about.badge')} />
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight light:text-foreground dark:text-white mb-4 font-[family-name:var(--font-heading)]">
            <EditableText contentKey="about.title" fallback={t('about.title')} />
          </h2>
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="accent-line-ornament" />
            <span className="accent-tag" style={{ boxShadow: '0 0 16px rgba(6,96,112,0.25), 0 2px 10px rgba(6,96,112,0.15)' }}><EditableText contentKey="about.pageBadge" fallback={t('about.pageBadge')} /></span>
            <div className="accent-line-ornament" />
          </div>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            <EditableText contentKey="about.description" fallback={t('about.description')} multiline />
          </p>
          <p className="text-muted-foreground text-base md:text-lg max-w-3xl mx-auto leading-relaxed mt-5">
            <EditableText contentKey="about.descriptionMore" fallback={t('about.descriptionMore')} multiline />
          </p>
        </motion.div>

        {/* Value Cards */}
        <motion.div
          variants={containerVariants}
          initial={mounted ? 'hidden' : 'visible'}
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5"
        >
          <motion.article variants={itemVariants} className="glass-card rounded-2xl p-7 md:p-9">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-brand/20 bg-brand/10"><Target className="h-6 w-6 text-brand" /></div>
            <h3 className="mb-3 text-xl font-semibold text-foreground"><EditableText contentKey="about.originTitle" fallback="رحلة النشأة" /></h3>
            <p className="text-sm leading-7 text-muted-foreground"><EditableText contentKey="about.originDescription" fallback="تأسست صدى في 2026 بخبرة فريق متراكمة تمتد لسنوات في صناعة المحتوى والتسويق والتصوير والإنتاج الرقمي." multiline /></p>
          </motion.article>
          <motion.article variants={itemVariants} className="glass-card rounded-2xl p-7 md:p-9">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-brand/20 bg-brand/10"><Lightbulb className="h-6 w-6 text-brand" /></div>
            <h3 className="mb-3 text-xl font-semibold text-foreground"><EditableText contentKey="about.philosophyTitle" fallback="فلسفة صدى" /></h3>
            <p className="text-sm leading-7 text-muted-foreground"><EditableText contentKey="about.philosophyDescription" fallback="نقدّم العمل بثقة ووضوح، ونبني كل محتوى وفعالية وحملة وفق هدف قابل للفهم والقياس." multiline /></p>
          </motion.article>
        </motion.div>

        <motion.div variants={itemVariants} initial={mounted ? 'hidden' : 'visible'} whileInView="visible" viewport={{ once: true }} className="glass-card mb-14 rounded-2xl p-6 md:p-8">
          <h3 className="mb-5 text-lg font-semibold text-foreground"><EditableText contentKey="about.valuesTitle" fallback="قيم العمل" /></h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {values.map((value) => (
              <div key={value.title} className="flex items-start gap-3 rounded-xl border border-brand/10 px-4 py-3">
                <value.icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                <div><h4 className="text-sm font-semibold text-foreground"><EditableText contentKey={`about.value.${value.title}.title`} fallback={value.title} /></h4><p className="text-xs leading-6 text-muted-foreground"><EditableText contentKey={`about.value.${value.title}.description`} fallback={value.description} multiline /></p></div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          initial={mounted ? { opacity: 0, y: 24 } : { opacity: 1, y: 0 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.7, ease: defaultEase }}
          className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5"
        >
          <Link href="/portfolio" className="rounded-xl border border-brand/10 bg-white/[0.02] px-4 py-5 text-center transition-colors hover:border-brand/25">
            <BriefcaseBusiness className="mx-auto mb-2 h-5 w-5 text-brand" />
            <div className="text-2xl font-bold text-brand">{dynamicStats.projects}+<span className="sr-only"> مشروع وفيديو</span></div>
            <div className="text-xs text-muted-foreground"><EditableText contentKey="stats.projectsLabel" fallback="المشاريع" /></div>
          </Link>
          <Link href="/clients" className="rounded-xl border border-brand/10 bg-white/[0.02] px-4 py-5 text-center transition-colors hover:border-brand/25">
            <Users className="mx-auto mb-2 h-5 w-5 text-brand" />
            <div className="text-2xl font-bold text-brand">{dynamicStats.clients}</div>
            <div className="text-xs text-muted-foreground"><EditableText contentKey="stats.clientsLabel" fallback="العملاء" /></div>
          </Link>
          <Link href="/about#team" className="rounded-xl border border-brand/10 bg-white/[0.02] px-4 py-5 text-center transition-colors hover:border-brand/25">
            <Users className="mx-auto mb-2 h-5 w-5 text-brand" />
            <div className="text-2xl font-bold text-brand">{dynamicStats.teamMembers}</div>
            <div className="text-xs text-muted-foreground"><EditableText contentKey="stats.teamLabel" fallback="فريق العمل" /></div>
          </Link>
          <div className="rounded-xl border border-brand/10 bg-white/[0.02] px-4 py-5 text-center">
            <CalendarDays className="mx-auto mb-2 h-5 w-5 text-brand" />
            <div className="text-2xl font-bold text-brand">{dynamicStats.years}</div>
            <div className="text-xs text-muted-foreground"><EditableText contentKey="stats.yearsLabel" fallback="سنوات الخبرة" /></div>
          </div>
        </motion.div>

        {/* Learn More */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-10"
        >
          <Link
            href={buildLocalizedPath('/about', lang)}
            className="inline-flex items-center justify-center gap-2 btn-premium rounded-full px-8 h-11 text-sm font-medium"
          >
            <EditableText contentKey="common.learnMore" fallback={t('common.learnMore')} />
            <ArrowRight className="w-4 h-4 ms-1" />
          </Link>
        </motion.div>
      </div>

      <img src="/logo-white.svg" alt="" aria-hidden="true" className="pointer-events-none absolute -left-16 bottom-4 w-[280px] opacity-[0.025] sm:w-[420px]" />
    </section>
  )
}