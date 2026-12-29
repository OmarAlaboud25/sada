'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Calendar, User, Diamond,
  ArrowUpRight, Clock, Sparkles,
} from 'lucide-react'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath } from '@/lib/locale'
import type { BlogPost } from '@prisma/client'

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] } },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const categoryColorMap: Record<string, string> = {
  'Strategy': 'bg-brand/20 text-brand border-brand/30',
  'Design': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  'Development': 'bg-violet-500/20 text-violet-400 border-violet-500/30',
  'Marketing': 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  'Insights': 'bg-brand-500/20 text-brand-400 border-brand-500/30',
}

const defaultCategoryColor = 'bg-brand/20 text-brand border-brand/30'

function getCategoryColor(category: string | null | undefined): string {
  if (!category) return defaultCategoryColor
  return categoryColorMap[category] || defaultCategoryColor
}

function getReadTimeMinutes(content: string | null | undefined): number {
  if (!content) return 3
  const words = content.split(/\s+/).length
  return Math.max(1, Math.ceil(words / 200))
}

function formatDate(date: Date, lang: string): string {
  return date.toLocaleDateString(lang === 'ar' ? 'ar-AE' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

interface BlogPageProps {
  posts: BlogPost[]
}

export default function BlogPage({ posts }: BlogPageProps) {
  const { t, lang } = useT()
  const [activeCategory, setActiveCategory] = useState('All')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const categories = useMemo(() => {
    return ['All', ...new Set(posts.map(p => p.category).filter(Boolean))] as string[]
  }, [posts])

  const featuredPost = posts.length > 0 ? posts[0] : null
  const gridPosts = posts.slice(1)

  const filteredPosts = activeCategory === 'All'
    ? gridPosts
    : gridPosts.filter((p) => p.category === activeCategory)

  const getCategoryLabel = (cat: string): string => {
    const map: Record<string, string> = {
      'All': t('common.all'),
      'Strategy': t('blog.catStrategy'),
      'Design': t('blog.catDesign'),
      'Development': t('blog.catDevelopment'),
      'Marketing': t('blog.catMarketing'),
      'Insights': t('blog.catInsights'),
    }
    return map[cat] || cat
  }

  return (
    <div className="relative overflow-hidden">
      {/* Global creative accent touches */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="accent-glow-orb w-[200px] h-[200px] top-[20%] right-[5%]" style={{ animationDelay: '3s' }} />
        <div className="accent-glow-orb w-[150px] h-[150px] bottom-[30%] left-[8%]" style={{ animationDelay: '7s', animationDuration: '13s' }} />
        <div className="accent-cosmic-dust" />
      </div>

      {/* ─── HERO ─── */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-brand/[0.08] via-transparent to-brand/[0.04]" />
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-brand/[0.04] blur-[120px]"
            animate={{ opacity: [0.3, 0.6, 0.3], scale: [0.95, 1.05, 0.95] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Accent creative touches in hero */}
          <div className="accent-energy-swirl w-[250px] h-[250px] top-[10%] right-[15%]" style={{ animationDuration: '22s', opacity: 0.3 }} />
          <div className="accent-light-streak top-[40%] left-[20%]" style={{ animationDelay: '2s' }} />
        </div>

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.span
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 text-brand text-xs font-medium tracking-widest uppercase mb-6"
            >
              {t('blog.badge')}
            </motion.span>

            <motion.h1
              variants={fadeInUp}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight font-[family-name:var(--font-heading)]"
            >
              <span className="text-foreground">{lang === 'ar' ? 'صدى ' : 'SADA '}</span>
              <span className="text-gradient-animated">{t('blog.title')}</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed mt-6"
            >
              {t('blog.description')}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-24" />

      {/* ─── FEATURED POST ─── */}
      {featuredPost && (
        <section className="py-8 md:py-12">
          <div className="container mx-auto px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
              className="glass-card rounded-xl overflow-hidden group max-w-5xl mx-auto relative"
            >
              <Link
                href={buildLocalizedPath(`/blog/${featuredPost.slug}`, lang)}
                className="absolute inset-0 z-10"
                aria-label={`Read featured blog post: ${featuredPost.title}`}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                {/* Image placeholder */}
                <div className="relative h-56 md:h-auto bg-gradient-to-br from-brand/20 via-brand/10 to-brand/5 overflow-hidden">
                  <div className="absolute inset-0 light:bg-black/10 light:group-hover:bg-black/5 dark:bg-black/20 dark:group-hover:bg-black/10 transition-colors duration-400" />
                  {/* Featured Badge */}
                  <div className="absolute top-4 start-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500 text-white text-xs font-semibold">
                      <Sparkles className="w-3 h-3" />
                      {t('common.featured')}
                    </span>
                  </div>
                  {/* Diamond decoration */}
                  <div className="absolute bottom-6 end-6 opacity-20">
                    <Diamond className="w-16 h-16 text-brand" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 flex flex-col justify-center">
                  <span className={`inline-flex items-center self-start px-3 py-1 rounded-full border text-xs font-medium mb-4 ${getCategoryColor(featuredPost.category)}`}>
                    {getCategoryLabel(featuredPost.category ?? '')}
                  </span>
                  <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3 group-hover:text-brand transition-colors duration-300">
                    {featuredPost.title}
                  </h2>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                    {featuredPost.excerpt}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5" />
                      {featuredPost.authorName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(featuredPost.createdAt, lang)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {getReadTimeMinutes(featuredPost.content)} {t('blog.minRead')}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-24" />

      {/* ─── BLOG GRID ─── */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          {/* Category Filter */}
          {categories.length > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5 }}
              className="flex flex-wrap justify-center gap-2 mb-10 md:mb-14"
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2 rounded-full text-sm font-medium border filter-btn ${
                    activeCategory === cat
                      ? 'filter-btn-active'
                      : `light:bg-background light:border-brand/20 light:text-brand-800 light:hover:text-brand-900 light:hover:border-brand/40 light:hover:bg-brand/[0.06] dark:glass dark:text-muted-foreground dark:hover:text-white dark:border-brand/20 dark:hover:border-brand/30 dark:hover:bg-brand/[0.06]`
                  }`}
                >
                  {getCategoryLabel(cat)}
                </button>
              ))}
            </motion.div>
          )}

          {/* Posts Grid */}
          {filteredPosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              <AnimatePresence mode="popLayout">
                {filteredPosts.map((post, index) => (
                  <motion.article
                    key={post.slug}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className="glass-card rounded-xl overflow-hidden group relative"
                  >
                    <Link
                      href={buildLocalizedPath(`/blog/${post.slug}`, lang)}
                      className="absolute inset-0 z-10"
                      aria-label={`Read full article: ${post.title}`}
                    />
                    {/* Category Badge */}
                    <div className="p-5 pb-0">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-medium ${getCategoryColor(post.category)}`}>
                        {getCategoryLabel(post.category ?? '')}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      <h3 className="text-base md:text-lg font-semibold text-foreground mb-2 group-hover:text-brand transition-colors duration-300 line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3 mb-4">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {post.authorName}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(post.createdAt, lang)}
                        </span>
                      </div>
                    </div>

                    {/* Hover diamond overlay */}
                    <div className="absolute top-3 end-3 opacity-0 group-hover:opacity-20 transition-opacity duration-400 pointer-events-none">
                      <Diamond className="w-8 h-8 text-brand" />
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">{t('blog.noPostsYet')}</p>
            </div>
          )}
        </div>
      </section>

      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-24" />

      {/* ─── COMING SOON ─── */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
            className="glass-card rounded-2xl p-8 md:p-12 max-w-3xl mx-auto text-center"
          >
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-brand/10 border border-brand/20 mb-5">
              <Sparkles className="w-6 h-6 text-brand" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3 font-[family-name:var(--font-heading)]">
              {t('blog.moreComing')}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed max-w-lg mx-auto">
              {t('blog.moreComingDesc')}
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  )
}