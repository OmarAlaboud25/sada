'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ArrowRight } from 'lucide-react'
import { useTheme } from '@/lib/theme-provider'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath } from '@/lib/locale'
import EditableText from '@/components/editable-text'
import EditableAction from '@/components/editable-action'
import PageHero from './page-hero'
import type { Project } from '@prisma/client'

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] } },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const gradients = [
  'from-rose-500/30 via-pink-600/20 to-purple-700/30',
  'from-emerald-500/30 via-teal-600/20 to-cyan-700/30',
  'from-brand-500/30 via-orange-600/20 to-red-700/30',
  'from-violet-500/30 via-purple-600/20 to-fuchsia-700/30',
  'from-yellow-500/30 via-brand-600/20 to-orange-700/30',
  'from-teal-500/30 via-green-600/20 to-emerald-700/30',
]

function parseTechnologies(techStr: string | null | undefined): string[] {
  if (!techStr) return []
  try {
    const parsed = JSON.parse(techStr)
    if (Array.isArray(parsed)) return parsed
  } catch { /* not JSON */ }
  return techStr.split(',').map(s => s.trim()).filter(Boolean)
}

interface PortfolioPageProps {
  projects: Project[]
}

export default function PortfolioPage({ projects }: PortfolioPageProps) {
  const { t, lang } = useT()
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  const isLight = mounted && theme === 'light'
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const categories = useMemo(() => {
    return ['All', ...new Set(projects.map(p => p.category).filter(Boolean))].filter((category) => category === 'All' || ['مشاريع برمجية', 'مشاريع سوشيال ميديا'].includes(category)) as string[]
  }, [projects])

  const filteredProjects = activeCategory === 'All'
    ? projects
    : projects.filter((p) => p.category === activeCategory)

  const getCategoryLabel = (cat: string): string => {
    const map: Record<string, string> = {
      'All': 'الكل',
      'مشاريع برمجية': 'مشاريع برمجية',
      'مشاريع سوشيال ميديا': 'مشاريع سوشيال ميديا',
    }
    return map[cat] || cat
  }

  const titleText = t('portfolio.pageTitle')
  const lastSpaceIdx = titleText.lastIndexOf(' ')

  return (
    <div className="relative overflow-hidden">
      {/* Global creative accent touches */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="accent-glow-orb w-[180px] h-[180px] top-[15%] left-[5%]" style={{ animationDelay: '4s' }} />
        <div className="accent-glow-orb w-[130px] h-[130px] bottom-[25%] right-[10%]" style={{ animationDelay: '8s', animationDuration: '14s' }} />
        <div className="accent-cosmic-dust" />
      </div>

      <PageHero
        titleId="portfolio-page-title"
        videoBackgroundSrc="/videos/portfolio-hero.mp4"
        videoPosterSrc="/videos/portfolio-hero-poster.webp"
        badge={<EditableText contentKey="portfolio.badge" fallback={t('portfolio.badge')} />}
        title={
          <>
            <EditableText contentKey="portfolio.pageTitlePrefix" fallback={titleText.substring(0, lastSpaceIdx)} />
            {' '}
            <EditableText contentKey="portfolio.pageTitleHighlight" fallback={titleText.substring(lastSpaceIdx + 1)} />
          </>
        }
        description={<EditableText contentKey="portfolio.pageSubtitle" fallback={t('portfolio.pageSubtitle')} multiline />}
        descriptionClassName="font-[family-name:var(--font-arabic)] font-normal"
      />

      {/* ─── CATEGORY FILTER ─── */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6 grid grid-cols-12">
          {categories.length > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5 }}
              className="col-span-12 flex flex-wrap justify-center gap-2 mb-10 md:mb-14"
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
                      className={`px-5 py-2 rounded-full text-sm font-medium border filter-btn font-[family-name:var(--font-arabic)] ${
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
          )}

          {/* Project Grid */}
          {filteredProjects.length > 0 ? (
            <div className="col-span-12 grid grid-cols-12 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project, index) => (
                  <motion.div
                    key={project.slug}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className="col-span-12 sm:col-span-6 lg:col-span-4 glass-card rounded-xl overflow-hidden group cursor-pointer"
                    onClick={() => setSelectedProject(project)}
                  >
                    {/* Gradient Placeholder */}
                    <div className={`relative h-48 md:h-56 bg-gradient-to-br ${gradients[index % gradients.length]} overflow-hidden`}>
                      <div className={`absolute inset-0 ${isLight ? 'bg-black/20 group-hover:bg-black/10' : 'bg-black/40 group-hover:bg-black/20'} transition-colors duration-400`} />
                      <div className="absolute inset-0 flex flex-col justify-end p-5">
                        <span className="inline-flex items-center self-start px-3 py-1 rounded-full bg-brand/20 border border-brand/30 text-brand text-xs font-normal mb-2" style={{ fontFamily: "'Hacen Samra', var(--font-arabic), serif" }}>
                          <EditableText contentKey={`portfolio.category.${project.category}`} fallback={getCategoryLabel(project.category)} />
                        </span>
                        <h3 className="text-lg font-bold text-white mb-1 font-[family-name:var(--font-arabic)]">
                          <EditableText contentKey={`project.${project.slug || project.title}.title`} fallback={project.title} />
                        </h3>
                        <p className={`${isLight ? 'text-foreground/70' : 'text-white/70'} text-sm line-clamp-2 font-[family-name:var(--font-arabic)] font-normal`}>
                          <EditableText contentKey={`project.${project.slug || project.title}.description`} fallback={project.description} multiline />
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg"><EditableText contentKey="portfolio.noProjects" fallback={t('common.noData') || 'No projects yet'} /></p>
            </div>
          )}
        </div>
      </section>

      {/* ─── DETAIL MODAL ─── */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className={`fixed inset-0 z-[70] ${isLight ? 'bg-black/50' : 'bg-black/80'} backdrop-blur-sm flex items-start justify-center overflow-y-auto py-8 px-4`}
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
              className="glass-strong rounded-2xl max-w-3xl w-full relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedProject(null)}
                className={`absolute top-4 end-4 z-10 w-10 h-10 rounded-full ${isLight ? 'bg-black/10 text-foreground hover:bg-black/20' : 'bg-white/10 text-white hover:bg-white/20'} backdrop-blur-sm flex items-center justify-center transition-colors`}
                aria-label={t('common.close')}
              >
                <X className="w-5 h-5" />
              </button>

              {/* Project Hero */}
              {(() => {
                const idx = projects.findIndex(p => p.id === selectedProject.id)
                return (
                  <div className={`relative h-48 md:h-64 bg-gradient-to-br ${gradients[idx >= 0 ? idx % gradients.length : 0]} rounded-t-2xl overflow-hidden`}>
                    <div className={`absolute inset-0 ${isLight ? 'bg-black/10' : 'bg-black/30'}`} />
                    <div className="absolute bottom-0 start-0 end-0 p-6 md:p-8">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-brand/20 border border-brand/30 text-brand text-xs font-medium mb-3">
                        <EditableText contentKey={`portfolio.category.${selectedProject.category}`} fallback={getCategoryLabel(selectedProject.category)} />
                      </span>
                      <h2 className="text-2xl md:text-3xl font-bold text-white font-[family-name:var(--font-heading)]">
                        <EditableText contentKey={`project.${selectedProject.slug || selectedProject.title}.title`} fallback={selectedProject.title} />
                      </h2>
                    </div>
                  </div>
                )
              })()}

              {/* Content */}
              <div className="p-6 md:p-8 space-y-6">
                <p className="text-muted-foreground text-base leading-relaxed font-[family-name:var(--font-arabic)] font-normal">
                  <EditableText contentKey={`project.${selectedProject.slug || selectedProject.title}.description`} fallback={selectedProject.description} multiline />
                </p>

                {/* Challenge, Solution, Results */}
                <div className="grid grid-cols-1 gap-4">
                  {selectedProject.challenge && (
                    <div className="glass-card rounded-xl p-5">
                      <h4 className="text-brand text-sm font-bold uppercase tracking-wider mb-2 font-[family-name:var(--font-arabic)]"><EditableText contentKey="portfolio.challenge" fallback={t('portfolio.challenge')} /></h4>
                      <p className="text-muted-foreground text-sm leading-relaxed font-[family-name:var(--font-arabic)] font-normal"><EditableText contentKey={`project.${selectedProject.slug || selectedProject.title}.challenge`} fallback={selectedProject.challenge} multiline /></p>
                    </div>
                  )}
                  {selectedProject.solution && (
                    <div className="glass-card rounded-xl p-5">
                      <h4 className="text-brand text-sm font-bold uppercase tracking-wider mb-2 font-[family-name:var(--font-arabic)]"><EditableText contentKey="portfolio.solution" fallback={t('portfolio.solution')} /></h4>
                      <p className="text-muted-foreground text-sm leading-relaxed font-[family-name:var(--font-arabic)] font-normal"><EditableText contentKey={`project.${selectedProject.slug || selectedProject.title}.solution`} fallback={selectedProject.solution} multiline /></p>
                    </div>
                  )}
                  {selectedProject.results && (
                    <div className="glass-card rounded-xl p-5">
                      <h4 className="text-brand text-sm font-bold uppercase tracking-wider mb-2 font-[family-name:var(--font-arabic)]"><EditableText contentKey="portfolio.results" fallback={t('portfolio.results')} /></h4>
                      <p className="text-muted-foreground text-sm leading-relaxed font-[family-name:var(--font-arabic)] font-normal"><EditableText contentKey={`project.${selectedProject.slug || selectedProject.title}.results`} fallback={selectedProject.results} multiline /></p>
                    </div>
                  )}
                </div>

                {/* Technologies */}
                {parseTechnologies(selectedProject.technologies).length > 0 && (
                  <div>
                    <h4 className={`${isLight ? 'text-foreground' : 'text-white'} text-sm font-bold mb-3 font-[family-name:var(--font-arabic)]`}><EditableText contentKey="portfolio.technologies" fallback={t('portfolio.technologies')} /></h4>
                    <div className="flex flex-wrap gap-2">
                      {parseTechnologies(selectedProject.technologies).map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 rounded-full bg-brand/10 border border-brand/20 text-brand text-xs font-normal"
                          style={{ fontFamily: "'Hacen Samra', var(--font-arabic), serif" }}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── CTA ─── */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6 grid grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
            className="col-span-12 md:col-start-2 md:col-span-10 xl:col-start-3 xl:col-span-8 text-center max-w-3xl mx-auto"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-6 font-[family-name:var(--font-heading)]">
              <EditableText contentKey="portfolio.ctaTitle" fallback={t('portfolio.ctaTitle')} />
            </h2>
          <p className="text-xl md:text-2xl font-bold text-brand mt-3 mb-4 font-[family-name:var(--font-arabic)]"><EditableText contentKey="portfolio.ctaSubtitle" fallback={t('portfolio.ctaSubtitle')} /></p>
            <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto leading-relaxed mb-8 font-[family-name:var(--font-arabic)] font-normal">
              <EditableText contentKey="portfolio.ctaDescription" fallback={t('portfolio.ctaDescription')} multiline />
            </p>
            <Link
              href={buildLocalizedPath('/contact', lang)}
              className="btn-premium rounded-full px-8 h-12 text-sm font-medium transition-colors inline-flex items-center gap-2 justify-center"
            >
              <EditableText contentKey="portfolio.ctaButton" fallback={t('portfolio.ctaButton')} />
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
