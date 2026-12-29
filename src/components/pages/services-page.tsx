'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  ChevronDown, Search, Target, Rocket, BarChart3,
  Diamond, Palette, Code2, TrendingUp, Film,
  Globe2, Megaphone, LineChart,
  ArrowRight, LucideIcon, Layers,
} from 'lucide-react'
import { useTheme } from '@/lib/theme-provider'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath } from '@/lib/locale'
import EditableText from '@/components/editable-text'
import PageHero from './page-hero'
import type { Service } from '@prisma/client'
import styles from './services-page.module.css'

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] } },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const processStepKeys = [
  { icon: Search, titleKey: 'services.stepDiscovery' as const, descKey: 'services.stepDiscoveryDesc' as const },
  { icon: Target, titleKey: 'services.stepStrategy' as const, descKey: 'services.stepStrategyDesc' as const },
  { icon: Rocket, titleKey: 'services.stepExecution' as const, descKey: 'services.stepExecutionDesc' as const },
  { icon: BarChart3, titleKey: 'services.stepOptimization' as const, descKey: 'services.stepOptimizationDesc' as const },
]

const iconMap: Record<string, LucideIcon> = {
  'diamond': Diamond,
  'palette': Palette,
  'code2': Code2,
  'trendingup': TrendingUp,
  'film': Film,
  'barchart3': BarChart3,
  'globe2': Globe2,
  'megaphone': Megaphone,
  'linechart': LineChart,
  'search': Search,
  'target': Target,
  'rocket': Rocket,
  'layers': Layers,
}

function getServiceIcon(iconName: string): LucideIcon {
  const key = iconName.toLowerCase().replace(/[-_\s]/g, '')
  return iconMap[key] || Layers
}

interface ServicesPageProps {
  services: Service[]
}

export default function ServicesPage({ services }: ServicesPageProps) {
  const { t, lang } = useT()
  const { theme } = useTheme()
  const isLight = theme === 'light'
  const reduceMotion = useReducedMotion()
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  const scrollToServices = () => {
    document.getElementById('services-list')?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  const processTitle = t('services.processTitle')
  const processLastSpaceIdx = processTitle.lastIndexOf(' ')

  const offerTitle = t('services.offerTitle')
  const offerLastSpaceIdx = offerTitle.lastIndexOf(' ')

  const ctaTitle = t('services.ctaTitle')
  const ctaLastSpaceIdx = ctaTitle.indexOf('?') > -1 ? ctaTitle.indexOf('?') : ctaTitle.lastIndexOf(' ')
  const ctaTitleEnd = ctaTitle.substring(ctaLastSpaceIdx + 1)

  return (
      <div className={`${styles.page} relative overflow-hidden flex flex-col`}>
      {/* ─── HERO ─── */}
      <PageHero
        titleId="services-page-title"
        badge={<EditableText contentKey="services.pageHeroBadge" fallback="خدمات متخصصة" />}
        title={<EditableText contentKey="services.pageHeroTitle" fallback="خدماتنا" />}
        description={<EditableText contentKey="services.pageSubtitle" fallback={t('services.pageSubtitle')} multiline />}
        action={{
          label: <EditableText contentKey="services.pageHeroAction" fallback="استكشف الخدمات" />,
          onClick: scrollToServices,
        }}
      />

      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-24" />

      {/* ─── SERVICES LIST (Accordion) ─── */}
      <section id="services-list" className="scroll-mt-20 py-16 md:py-24 order-2">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={staggerContainer}
            className="text-center mb-12 md:mb-16"
          >
            <motion.span
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 text-brand text-xs font-medium tracking-widest uppercase mb-6"
            >
              <EditableText contentKey="services.offerBadge" fallback={t('services.offerBadge')} />
            </motion.span>
            <motion.h2
              variants={fadeInUp}
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground font-[family-name:var(--font-heading)]"
            >
              <EditableText contentKey="services.offerTitlePrefix" fallback={offerTitle.substring(0, offerLastSpaceIdx)} />
              {' '}
              <EditableText contentKey="services.offerTitleHighlight" fallback={offerTitle.substring(offerLastSpaceIdx + 1)} className="text-gradient-animated" />
            </motion.h2>
          </motion.div>

          {services.length > 0 ? (
            <div className="max-w-4xl mx-auto space-y-3">
              {services.map((service, index) => {
                const ServiceIcon = getServiceIcon(service.icon)
                const details = service.process || service.benefits || service.description
                return (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-30px' }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className="glass-card rounded-xl overflow-hidden"
                  >
                    <div
                      onClick={() => toggleExpand(service.id)}
                      className="w-full flex items-center gap-4 p-5 md:p-6 text-start cursor-pointer"
                      aria-expanded={expandedId === service.id}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.target !== event.currentTarget) return
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          toggleExpand(service.id)
                        }
                      }}
                    >
                      {/* Numbered badge */}
                      <span className="flex-shrink-0 flex items-center justify-center w-9 h-9 rounded-lg bg-brand/10 border border-brand/20 text-brand text-sm font-bold font-[family-name:var(--font-heading)]">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      {/* Icon */}
                      <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-brand/10 border border-brand/20">
                        <ServiceIcon className="w-5 h-5 text-brand" />
                      </div>

                      {/* Title & Description */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base md:text-lg font-semibold text-foreground">
                          <EditableText contentKey={`service.${service.slug || service.title}.title`} fallback={service.title} />
                        </h3>
                        <p className="text-muted-foreground text-sm leading-relaxed mt-0.5 hidden sm:block">
                          <EditableText contentKey={`service.${service.slug || service.title}.description`} fallback={service.description} multiline />
                        </p>
                      </div>

                      {/* Chevron indicator */}
                      <motion.div
                        animate={{ rotate: expandedId === service.id ? 180 : 0 }}
                        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
                        className="flex-shrink-0"
                      >
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      </motion.div>
                    </div>

                    {/* Expandable Details */}
                    <AnimatePresence>
                      {expandedId === service.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 md:px-6 pb-5 md:pb-6 pt-0">
                            <div className={`border-t ${isLight ? 'border-brand/10' : 'border-white/[0.06]'} pt-4`}>
                              <p className="text-muted-foreground text-sm leading-relaxed sm:hidden mb-3">
                                <EditableText contentKey={`service.${service.slug || service.title}.description`} fallback={service.description} multiline />
                              </p>
                              <p className="text-muted-foreground text-sm leading-relaxed">
                                <EditableText contentKey={`service.${service.slug || service.title}.details`} fallback={details} multiline />
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg"><EditableText contentKey="services.noServices" fallback={t('common.noData') || 'No services yet'} /></p>
            </div>
          )}
        </div>
      </section>

      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-24" />

      {/* ─── OUR PROCESS ─── */}
      <section className="py-16 md:py-24 order-3">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={staggerContainer}
            className="text-center mb-12 md:mb-16"
          >
            <motion.span
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 text-brand text-xs font-medium tracking-widest uppercase mb-6"
            >
              <EditableText contentKey="services.processBadge" fallback={t('services.processBadge')} />
            </motion.span>
            <motion.h2
              variants={fadeInUp}
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground font-[family-name:var(--font-heading)]"
            >
              <EditableText contentKey="services.processTitlePrefix" fallback={processTitle.substring(0, processLastSpaceIdx)} />
              {' '}
              <EditableText contentKey="services.processTitleHighlight" fallback={processTitle.substring(processLastSpaceIdx + 1)} className="text-gradient-animated" />
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={staggerContainer}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto relative"
          >
            {/* Connecting lines (desktop only) */}
            <div className="hidden lg:block absolute top-[3.5rem] left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-brand/30 via-brand/15 to-brand/30" />

            {processStepKeys.map((step, index) => (
              <motion.div
                key={step.titleKey}
                variants={fadeInUp}
                className="glass-card rounded-xl p-6 text-center relative group cursor-default"
              >
                {/* Step number */}
                <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-full bg-brand/10 border border-brand/20 mb-5 group-hover:bg-brand/20 group-hover:border-brand/40 transition-all duration-400">
                  <step.icon className="w-6 h-6 text-brand" />
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand text-background text-[10px] font-bold flex items-center justify-center">
                    {index + 1}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2"><EditableText contentKey={step.titleKey} fallback={t(step.titleKey)} /></h3>
                <p className="text-muted-foreground text-sm leading-relaxed"><EditableText contentKey={step.descKey} fallback={t(step.descKey)} multiline /></p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-24" />

      {/* ─── CTA ─── */}
      <section className="py-16 md:py-24 order-6">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
            className="glass-card rounded-2xl p-8 md:p-12 max-w-4xl mx-auto text-center relative"
          >
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-brand/[0.06] via-transparent to-brand/[0.03] pointer-events-none" />
            <div className="relative z-10">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4 font-[family-name:var(--font-heading)]">
                <EditableText contentKey="services.ctaTitle" fallback={t('services.ctaTitle')} />
              </h2>
              <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto leading-relaxed mb-8">
                <EditableText contentKey="services.ctaDescription" fallback={t('services.ctaDescription')} multiline />
              </p>
              <Link
                href={buildLocalizedPath('/contact', lang)}
                className="btn-premium rounded-full px-8 h-12 text-sm font-medium transition-colors inline-flex items-center gap-2 justify-center"
              >
                <EditableText contentKey="services.ctaButton" fallback={t('services.ctaButton')} />
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
