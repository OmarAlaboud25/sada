'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useTheme } from '@/lib/theme-provider'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath } from '@/lib/locale'
import { APP_CONFIG } from '@/lib/config'
import EditableText from '@/components/editable-text'
import EditableAction from '@/components/editable-action'
import InlineCardActions from '@/components/inline-card-actions'
import EditableMedia from '@/components/editable-media'
import { safeNavigationHref } from '@/lib/safe-link'

const CATEGORY_GRADIENTS: Record<string, string> = {
  'Branding': 'from-rose-500/30 via-pink-600/20 to-purple-700/30',
  'UI/UX': 'from-emerald-500/30 via-teal-600/20 to-cyan-700/30',
  'Marketing': 'from-brand-500/30 via-orange-600/20 to-red-700/30',
  'Development': 'from-blue-500/30 via-indigo-600/20 to-violet-700/30',
  'Content': 'from-yellow-500/30 via-brand-600/20 to-orange-700/30',
}

const FALLBACK_PROJECTS = [
  { id: undefined, slug: undefined, title: 'تغطية حفل تخرج الجامعة الدولية للعلوم والنهضة', category: 'تغطية فعاليات', description: 'تغطية إعلامية مصورة وحزمة مخرجات للفعالية.', thumbnail: null, previewUrl: null },
  { id: undefined, slug: undefined, title: 'بناء وإدارة صفحات عملاء صدى', category: 'صفحات ومحتوى', description: 'خطط محتوى وبناء صفحات وانتشار العلامات لدى الجمهور.', thumbnail: null, previewUrl: null },
  { id: undefined, slug: undefined, title: 'الموقع الشخصي لشركة صدى', category: 'مشاريع برمجية', description: 'موقع صدى الرسمي للعرض والتعريف والخدمات.', thumbnail: null, previewUrl: 'https://sada-agency.vercel.app/' },
]

interface ProjectItem {
  id?: string
  title: string
  slug?: string
  description: string
  category: string
  thumbnail?: string | null
  order?: number
  previewUrl?: string | null
}

export default function PortfolioPreview({ projects: dbProjects }: { projects?: ProjectItem[] }) {
  const [activeCategory, setActiveCategory] = useState('All')
  const { theme } = useTheme()
  const { t, lang } = useT()
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  const isLight = mounted && theme === 'light'

  const projects = dbProjects && dbProjects.length > 0 ? dbProjects : FALLBACK_PROJECTS

  const getCategoryLabel = (cat: string): string => {
    const map: Record<string, string> = {
      'All': t('common.all'),
      'Branding': t('portfolio.catBranding'),
      'UI/UX': t('portfolio.catUiUx'),
      'Marketing': t('portfolio.catMarketing'),
      'Development': t('portfolio.catDevelopment'),
      'Content': t('portfolio.catContent'),
    }
    return map[cat] || cat
  }

  const categories = useMemo(() => {
    const cats = Array.from(new Set(projects.map((p) => p.category)))
    return ['All', ...cats]
  }, [projects])

  const filteredProjects = activeCategory === 'All'
    ? projects
    : projects.filter((p) => p.category === activeCategory)

  const getGradient = (category: string) =>
    CATEGORY_GRADIENTS[category] || 'from-brand-500/30 via-brand-600/20 to-brand-700/30'

  return (
    <section id="portfolio" className="relative py-20 md:py-28 overflow-hidden cinematic-section section-brand-depth accent-veil">
      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-20" />

      {/* Creative accent background touches */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="accent-glow-orb w-[200px] h-[200px] top-[10%] right-[5%]" style={{ animationDelay: '2s' }} />
        <div className="accent-glow-orb w-[150px] h-[150px] bottom-[20%] left-[8%]" style={{ animationDelay: '6s', animationDuration: '13s' }} />
        <div className="accent-cosmic-dust" />
        <div className="accent-light-streak top-[40%] right-[25%]" style={{ animationDelay: '3s' }} />
      </div>

      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-10 md:mb-14"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-accent-500/60 bg-accent-500/20 text-accent-400 text-xs font-bold tracking-widest uppercase mb-6" style={{ boxShadow: '0 0 22px rgba(6,96,112,0.28), 0 2px 12px rgba(6,96,112,0.18)' }}>
            <EditableText contentKey="portfolio.badge" fallback={t('portfolio.badge')} />
          </span>
          <h2 className={`text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight ${isLight ? 'text-foreground' : 'text-white'} mb-6 font-[family-name:var(--font-heading)]`}>
            <EditableText contentKey="portfolio.title" fallback={t('portfolio.title')} />
          </h2>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            <EditableText contentKey="portfolio.description" fallback={t('portfolio.description')} multiline />
          </p>
        </motion.div>

        {/* Category Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap justify-center gap-2 mb-10 md:mb-14"
        >
          {categories.map((cat) => (
            <EditableAction
              key={cat}
              contentKey={`portfolio.category.${cat}`}
              fallback={getCategoryLabel(cat)}
            >
              {(label) => (
                <button
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2 rounded-full text-sm font-medium border filter-btn ${
                    activeCategory === cat
                      ? 'filter-btn-active'
                      : isLight
                        ? 'bg-white border-brand/20 text-brand-800 hover:text-brand-900 hover:border-brand/40 hover:bg-brand/[0.06]'
                        : 'bg-brand/8 border-brand/20 text-brand-300 hover:text-white hover:border-brand/30 hover:bg-brand/[0.06]'
                  }`}
                >
                  {label}
                </button>
              )}
            </EditableAction>
          ))}
        </motion.div>

        {/* Project Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => {
              const previewHref = safeNavigationHref(project.previewUrl)
              return (
              <motion.div
                key={project.title}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="glass-card portfolio-artwork-card crystal-card crystal-reflection crystal-edge-accent accent-gradient-border rounded-xl overflow-hidden group cursor-pointer"
              >
                {/* Gradient Placeholder */}
                <div className={`relative h-48 md:h-56 bg-gradient-to-br ${getGradient(project.category)} overflow-hidden`}>
                  <EditableMedia
                    value={project.thumbnail}
                    alt={project.title}
                    fallback={<div className="absolute inset-0" />}
                    className="absolute inset-0 h-full w-full object-cover"
                    entity="project"
                    itemId={project.id}
                    field="thumbnail"
                  />
                  {/* Overlay */}
                  <div className={`absolute inset-0 ${isLight ? 'bg-brand/10 group-hover:bg-brand/5' : 'bg-black/40 group-hover:bg-black/20'} transition-colors duration-400`} />
                  {/* Content overlay */}
                  <div className="absolute inset-0 flex flex-col justify-end p-5">
                    <span className="inline-flex items-center self-start px-3 py-1 rounded-full bg-brand/20 border border-brand/30 text-brand text-xs font-medium mb-2">
                      <EditableText contentKey={`portfolio.category.${project.category}`} fallback={getCategoryLabel(project.category)} />
                    </span>
                    <h3 className={`text-lg font-semibold ${isLight ? 'text-foreground' : 'text-white'} mb-1`}>
                      <EditableText contentKey={`project.${project.slug || project.title}.title`} fallback={project.title} />
                    </h3>
                    <p className={`${isLight ? 'text-muted-foreground' : 'text-white/70'} text-sm line-clamp-2`}>
                      <EditableText contentKey={`project.${project.slug || project.title}.description`} fallback={project.description} multiline />
                    </p>
                  </div>
                  {/* Arrow */}
                  <div className={`absolute top-4 end-4 w-10 h-10 rounded-full ${isLight ? 'bg-brand/10' : 'bg-white/10'} backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                    <ArrowUpRight className={`w-5 h-5 ${isLight ? 'text-foreground' : 'text-white'}`} />
                  </div>
                  {/* Preview Button */}
                  {previewHref && (
                    <a
                      href={previewHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute top-4 end-4 inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-black/35 px-4 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:border-white/30"
                    >
                      <EditableText contentKey="portfolio.preview" fallback="معاينة" />
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </div>
                {project.id && (
                  <div className="absolute start-3 top-3 z-20">
                    <InlineCardActions entity="project" item={{ ...project }} />
                  </div>
                )}
              </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
        <div className="mt-6 flex justify-center">
          <InlineCardActions entity="project" addLabel="إضافة مشروع" />
        </div>

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-12"
        >
          <Link
            href={buildLocalizedPath('/portfolio', lang)}
            className="inline-flex items-center justify-center gap-2 btn-premium rounded-full px-8 h-11 text-sm font-medium"
          >
            <EditableText contentKey="portfolio.viewAll" fallback={t('portfolio.viewAll')} />
            <ArrowUpRight className="w-4 h-4 ms-1" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
