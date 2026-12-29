'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import {
  Users, Building2, Globe2, Heart,
  ArrowRight, Star, Trophy, Handshake,
  ExternalLink,
} from 'lucide-react'
import { useTheme } from '@/lib/theme-provider'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath } from '@/lib/locale'
import { safeNavigationHref } from '@/lib/safe-link'
import { clientLogoAssets } from '@/lib/client-logo-assets'
import EditableText from '@/components/editable-text'
import EditableAction from '@/components/editable-action'
import PageHero from './page-hero'
import type { Client, Testimonial } from '@prisma/client'

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] } },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const clientStatKeys = [
  { icon: Users, labelKey: 'clients.statActiveClients' as const, value: '14', color: 'from-brand/20 to-brand/5' },
  { icon: Building2, labelKey: 'stats.projectsDelivered' as const, value: '300+', color: 'from-emerald-500/20 to-emerald-500/5' },
  { icon: Globe2, labelKey: 'stats.teamMembers' as const, value: '10', color: 'from-blue-500/20 to-blue-500/5' },
  { icon: Heart, labelKey: 'stats.yearsOfExcellence' as const, value: '5', color: 'from-rose-500/20 to-rose-500/5' },
]

const storyColors = [
  'from-brand/15 to-brand/5',
  'from-emerald-500/15 to-emerald-500/5',
  'from-rose-500/15 to-rose-500/5',
]

const partnershipHighlightKeys = [
  { icon: Trophy, labelKey: 'clients.valueLongTerm' as const, descKey: 'clients.valueLongTermDesc' as const },
  { icon: Handshake, labelKey: 'clients.valueCollaborative' as const, descKey: 'clients.valueCollaborativeDesc' as const },
  { icon: Star, labelKey: 'clients.valueRecognition' as const, descKey: 'clients.valueRecognitionDesc' as const },
]

function localizedSafeHref(value: unknown, lang: 'ar'): string | null {
  const href = safeNavigationHref(value)
  if (!href) return null
  return href.startsWith('/') ? buildLocalizedPath(href, lang) : href
}

interface ClientsPageProps {
  clients: Client[]
  testimonials: Testimonial[]
  comments: CommentItem[]
}

interface CommentItem {
  id: string
  name: string
  content: string
  rating: number
  createdAt: string | Date
}

export default function ClientsPage({ clients, testimonials, comments: initialComments }: ClientsPageProps) {
  const { t, lang } = useT()
  const { theme } = useTheme()
  const isLight = theme === 'light'
  const comments = initialComments
  const [commentName, setCommentName] = useState('')
  const [commentText, setCommentText] = useState('')
  const [commentRating, setCommentRating] = useState(5)
  const [commentStatus, setCommentStatus] = useState('')
  const [dynamicStats, setDynamicStats] = useState({ clients: 14, teamMembers: 10, projects: 300 })

  useEffect(() => {
    window.scrollTo(0, 0)
    fetch('/api/stats/public')
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data?.stats) setDynamicStats(data.stats) })
      .catch(() => undefined)
  }, [])

  const titleText = t('clients.pageTitle')
  const lastSpaceIdx = titleText.lastIndexOf(' ')

  const handleCommentSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setCommentStatus('جاري الحفظ...')

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: commentName, content: commentText, rating: commentRating }),
      })
      const data = await response.json()

      if (!response.ok || !data.success) {
        setCommentStatus(data.error || 'تعذر حفظ التعليق')
        return
      }

      setCommentName('')
      setCommentText('')
      setCommentRating(5)
      setCommentStatus('تم استلام تعليقك وسيظهر بعد مراجعته')
    } catch {
      setCommentStatus('تعذر الاتصال بالخادم')
    }
  }

  return (
    <div className="relative overflow-hidden">
      <PageHero
        titleId="clients-page-title"
        badge={<EditableText contentKey="clients.pageBadge" fallback={t('clients.pageBadge')} />}
        title={<EditableText contentKey="clients.pageTitle" fallback="نجومنا" />}
        description={<EditableText contentKey="clients.pageSubtitle" fallback={t('clients.pageSubtitle')} multiline />}
      />

      {/* ─── CLIENT STATISTICS ─── */}
      <section className="pt-0 pb-16 md:pb-24">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={staggerContainer}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto"
          >
            {clientStatKeys.map((stat, index) => {
              const value = index === 0
                ? `${dynamicStats.clients}`
                : index === 1
                  ? `${dynamicStats.projects}+`
                  : index === 2
                    ? `${dynamicStats.teamMembers}`
                    : '5'
              return (
                <motion.div
                  key={stat.labelKey}
                  variants={fadeInUp}
                  className="glass-card rounded-xl p-5 md:p-6 text-center group cursor-default"
                >
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} border border-brand/15 mb-4`}>
                    <stat.icon className="w-5 h-5 text-brand" />
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-brand font-[family-name:var(--font-heading)] mb-1">
                    {value}
                  </div>
                  <div className="text-muted-foreground text-sm"><EditableText contentKey={stat.labelKey} fallback={t(stat.labelKey)} /></div>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* ─── CLIENT LOGOS GRID ─── */}
      <section className="py-16 md:py-24">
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
              <EditableText contentKey="clients.partnersBadge" fallback={t('clients.partnersBadge')} />
            </motion.span>
            <motion.h2
              variants={fadeInUp}
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground font-[family-name:var(--font-heading)]"
            >
              <EditableText contentKey="clients.partnersTitle" fallback={t('clients.partnersTitle')} />
            </motion.h2>
          </motion.div>

          {clients.length > 0 ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={staggerContainer}
              className="flex flex-wrap items-stretch justify-center gap-5 max-w-5xl mx-auto"
            >
              {clients.map((client) => {
                const curatedLogo = clientLogoAssets[client.name]
                const logoHref = curatedLogo?.src ?? safeNavigationHref(client.logo)

                return (
                  <motion.div
                    key={client.id}
                    variants={fadeInUp}
                    className="flex h-[272px] w-[180px] flex-col items-center justify-center gap-2 p-4 group cursor-default sm:w-[200px]"
                  >
                    {logoHref ? (
                      <div className="relative h-28 w-28 shrink-0">
                        <Image
                          src={logoHref}
                          alt={client.name}
                          fill
                          sizes="112px"
                          className="object-contain"
                          style={isLight ? { filter: 'brightness(0)' } : undefined}
                        />
                      </div>
                    ) : (
                      <div className="flex h-28 w-28 shrink-0 items-center justify-center">
                        <span className="text-brand text-xl md:text-2xl font-bold font-[family-name:var(--font-heading)]">
                          {client.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div className="flex h-10 w-full shrink-0 items-center justify-center gap-1.5 overflow-hidden">
                      <span className="line-clamp-2 text-muted-foreground text-sm font-medium leading-5 text-center">
                        <EditableText contentKey={`client.${client.name}.name`} fallback={client.name} />
                      </span>
                      {localizedSafeHref(client.website, lang) && (
                        <a
                          href={localizedSafeHref(client.website, lang) ?? undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-brand transition-colors"
                          aria-label={`${client.name} website`}
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <p className="h-8 w-full shrink-0 overflow-hidden text-muted-foreground text-xs text-center leading-4 line-clamp-2">
                      {client.workDescription && <EditableText contentKey={`client.${client.id}.workDescription`} fallback={client.workDescription} multiline />}
                    </p>
                    <div className="flex h-5 w-full shrink-0 items-center justify-center">
                      {localizedSafeHref(client.caseStudyLink, lang) && (
                        <a
                          href={localizedSafeHref(client.caseStudyLink, lang) ?? undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-brand text-xs font-medium hover:underline"
                        >
                          <EditableText contentKey="clients.viewCaseStudy" fallback={t('clients.viewCaseStudy')} />
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg"><EditableText contentKey="clients.noClients" fallback={t('common.noData') || 'No clients yet'} /></p>
            </div>
          )}
        </div>
      </section>

      {/* ─── SUCCESS STORIES (Testimonials) ─── */}
      <section className="py-16 md:py-24">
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
              <EditableText contentKey="clients.storiesBadge" fallback={t('clients.storiesBadge')} />
            </motion.span>
            <motion.h2
              variants={fadeInUp}
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground font-[family-name:var(--font-heading)]"
            >
              <EditableText contentKey="clients.storiesTitle" fallback={t('clients.storiesTitle')} />
            </motion.h2>
          </motion.div>

          {testimonials.length > 0 ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto"
            >
              {testimonials.map((story, index) => (
                <motion.div
                  key={story.id}
                  variants={fadeInUp}
                  className="glass-card rounded-xl p-6 relative overflow-hidden group cursor-default"
                >
                  {/* Glow effect */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${storyColors[index % storyColors.length]} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                      {safeNavigationHref(story.image) ? (
                        <div className="w-10 h-10 rounded-full border border-brand/20 overflow-hidden flex-shrink-0">
                          <img
                            src={safeNavigationHref(story.image) ?? undefined}
                            alt={story.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center flex-shrink-0">
                          <span className="text-brand text-sm font-bold">{story.company.charAt(0)}</span>
                        </div>
                      )}
                      <div>
                        <h3 className="text-foreground text-sm font-semibold">
                          <EditableText contentKey={`testimonial.${story.id}.name`} fallback={story.name} />
                        </h3>
                        <p className="text-muted-foreground text-xs">
                          <EditableText contentKey={`testimonial.${story.id}.role`} fallback={story.role} />
                          {' · '}
                          <EditableText contentKey={`testimonial.${story.id}.company`} fallback={story.company} />
                        </p>
                      </div>
                    </div>

                    <p className="text-muted-foreground text-sm leading-relaxed mb-4 italic">
                      &ldquo;<EditableText contentKey={`testimonial.${story.id}.content`} fallback={story.content} multiline />&rdquo;
                    </p>

                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand/10 border border-brand/20">
                      <Star className="w-3.5 h-3.5 text-brand" />
                      <span className="text-brand text-xs font-semibold">
                        {Array.from({ length: story.rating }).map((_, i) => (
                          <span key={i}>★</span>
                        ))}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg"><EditableText contentKey="clients.noTestimonials" fallback={t('common.noData') || 'No testimonials yet'} /></p>
            </div>
          )}
        </div>
      </section>

      {/* ─── PUBLIC COMMENTS ─── */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 text-brand text-xs font-medium mb-5">
              <EditableText contentKey="clients.commentsBadge" fallback="تعليقات عملائنا" />
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              <EditableText contentKey="clients.commentsTitle" fallback="شاركنا رأيك بتجربة صدى" />
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
            <form onSubmit={handleCommentSubmit} className="glass-card rounded-2xl p-6 md:p-8">
              <div className="grid gap-4">
                <label className="grid gap-2 text-sm text-foreground"><EditableText contentKey="clients.commentNameLabel" fallback="الاسم" />
                  <input value={commentName} onChange={(event) => setCommentName(event.target.value)} required maxLength={80} className="h-12 rounded-lg border border-brand/20 bg-background px-4 text-foreground outline-none focus:border-brand/50" placeholder="اكتب اسمك" />
                </label>
                <label className="grid gap-2 text-sm text-foreground"><EditableText contentKey="clients.commentLabel" fallback="التعليق" />
                  <textarea value={commentText} onChange={(event) => setCommentText(event.target.value)} required maxLength={1000} rows={4} className="rounded-lg border border-brand/20 bg-background p-4 text-foreground outline-none focus:border-brand/50 resize-y" placeholder="اكتب رأيك وتجربتك" />
                </label>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-1" aria-label="التقييم بالنجوم">
                    {[1,2,3,4,5].map((rating) => (
                      <button key={rating} type="button" onClick={() => setCommentRating(rating)} className="p-1" aria-label={`تقييم ${rating} نجوم`}>
                        <Star className={`w-6 h-6 ${rating <= commentRating ? 'text-brand fill-brand' : 'text-muted-foreground'}`} />
                      </button>
                    ))}
                  </div>
                  <EditableAction contentKey="clients.commentSubmit" fallback="إرسال التعليق">
                    {(label) => (
                      <button type="submit" className="btn-premium h-11 rounded-lg px-6 text-sm font-medium">
                        {label}
                      </button>
                    )}
                  </EditableAction>
                </div>
                {commentStatus && <p className="text-sm text-muted-foreground">{commentStatus}</p>}
              </div>
            </form>

            <div className="grid gap-4 content-start">
              {comments.length > 0 ? comments.map((comment) => (
                <article key={comment.id} className="glass-card rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <strong className="text-foreground">{comment.name}</strong>
                    <div className="flex text-brand" role="img" aria-label={`${comment.rating} نجوم`}>
                      {Array.from({ length: comment.rating }).map((_, index) => <Star key={index} className="w-4 h-4 fill-brand" />)}
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">{comment.content}</p>
                </article>
              )) : (
                <div className="glass-card rounded-2xl p-8 text-center text-muted-foreground">
                  <EditableText contentKey="clients.noComments" fallback="لا توجد تعليقات بعد. كن أول من يشاركنا رأيه." />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── PARTNERSHIP HIGHLIGHTS ─── */}
      <section className="py-16 md:py-24">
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
              <EditableText contentKey="clients.whyBadge" fallback={t('clients.whyBadge')} />
            </motion.span>
            <motion.h2
              variants={fadeInUp}
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground font-[family-name:var(--font-heading)]"
            >
              <EditableText contentKey="clients.whyTitle" fallback={t('clients.whyTitle')} />
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto"
          >
            {partnershipHighlightKeys.map((item) => (
              <motion.div
                key={item.labelKey}
                variants={fadeInUp}
                className="glass-card rounded-xl p-6 text-center group cursor-default"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-brand/10 border border-brand/20 mb-5 group-hover:bg-brand/20 group-hover:border-brand/40 transition-all duration-400">
                  <item.icon className="w-6 h-6 text-brand" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2"><EditableText contentKey={item.labelKey} fallback={t(item.labelKey)} /></h3>
                <p className="text-muted-foreground text-sm leading-relaxed"><EditableText contentKey={item.descKey} fallback={t(item.descKey)} multiline /></p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-16 md:py-24">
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
                <EditableText contentKey="clients.ctaTitle" fallback={t('clients.ctaTitle')} />
              </h2>
              <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto leading-relaxed mb-8">
                <EditableText contentKey="clients.ctaDescription" fallback={t('clients.ctaDescription')} multiline />
              </p>
              <Link
                href={buildLocalizedPath('/contact', lang)}
                className="btn-premium rounded-full px-8 h-12 text-sm font-medium transition-colors inline-flex items-center gap-2 justify-center"
              >
                <EditableText contentKey="clients.ctaButton" fallback={t('clients.ctaButton')} />
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
