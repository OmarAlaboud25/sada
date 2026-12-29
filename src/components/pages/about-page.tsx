'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion, useScroll } from 'framer-motion'
import {
  Lightbulb, Award, Shield, Zap,
  Target, Eye,
  ArrowRight,
} from 'lucide-react'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath } from '@/lib/locale'
import { safeNavigationHref } from '@/lib/safe-link'
import EditableText from '@/components/editable-text'
import type { TeamMember } from '@prisma/client'

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] } },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
}

const coreValueKeys = [
  {
    icon: Lightbulb,
    titleKey: 'about.valueInnovation' as const,
    descKey: 'about.valueInnovationDesc' as const,
  },
  {
    icon: Award,
    titleKey: 'about.valueExcellence' as const,
    descKey: 'about.valueExcellenceDesc' as const,
  },
  {
    icon: Shield,
    titleKey: 'about.valueIntegrity' as const,
    descKey: 'about.valueIntegrityDesc' as const,
  },
  {
    icon: Zap,
    titleKey: 'about.valueImpact' as const,
    descKey: 'about.valueImpactDesc' as const,
  },
]

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('')
}

interface AboutPageProps {
  teamMembers: TeamMember[]
  projectCount: number
}

export default function AboutPage({ teamMembers, projectCount: _projectCount }: AboutPageProps) {
  const { t, lang } = useT()
  const journeyRef = useRef<HTMLElement>(null)
  const { scrollYProgress: journeyProgress } = useScroll({
    target: journeyRef,
    offset: ['start 72%', 'end 35%'],
  })

  useEffect(() => {
    if (window.location.hash === '#team') {
      requestAnimationFrame(() => {
        document.getElementById('team')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    } else {
      window.scrollTo(0, 0)
    }
  }, [])

  return (
    <div className="relative overflow-hidden">
      {/* ─── 1. OUR STORY ─── */}
      <section className="relative min-h-[78vh] flex items-center py-20 md:py-28 overflow-hidden">
        <video
          autoPlay
          muted
          loop
          playsInline
          poster="https://res.cloudinary.com/ladqg1fb/image/upload/f_auto/q_auto/hero-dark-poster.png"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
          aria-hidden="true"
        >
          <source src="https://cdn.rapidfile.cc/O6za3999nm/hero-dark.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,96,112,.18),transparent_38%),linear-gradient(180deg,rgba(2,12,14,.78),rgba(2,12,14,.92))]" />
        <img
          src="/logo-white.svg"
          alt=""
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 w-[min(55vw,520px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.07] blur-[2px]"
        />

        <div className="container relative z-10 mx-auto px-4 md:px-6">
          <div className="mx-auto max-w-6xl text-center">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-brand"
            >
              <EditableText contentKey="about.ourStory" fallback={t('about.ourStory')} />
            </motion.span>

            <h1 className="text-5xl font-bold tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[5.5rem] font-[family-name:var(--font-heading)]">
              صدى قصة وأثر
            </h1>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-30px' }}
              variants={staggerContainer}
              className="mx-auto mt-8 max-w-3xl"
            >
              <motion.p variants={fadeInUp} className="text-base leading-relaxed text-white/82 md:text-lg">
                <EditableText contentKey="about.storyP1" fallback={t('about.storyP1')} multiline />
              </motion.p>
              <motion.p variants={fadeInUp} className="mt-4 text-sm leading-relaxed text-white/62 md:text-base">
                <EditableText contentKey="about.storyP2" fallback={t('about.storyP2')} multiline />
              </motion.p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-30px' }}
              variants={staggerContainer}
              className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-5 md:grid-cols-2"
            >
              <motion.article variants={fadeInUp} className="relative overflow-hidden rounded-2xl border border-white/12 bg-white/[0.06] px-6 py-7 text-center backdrop-blur-md md:px-8">
                <div className="absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-brand to-transparent" />
                <Target className="mx-auto mb-4 h-7 w-7 text-brand" />
                <h2 className="mb-3 text-xl font-semibold text-white"><EditableText contentKey="about.missionTitle" fallback={t('about.missionTitle')} /></h2>
                <p className="text-sm leading-relaxed text-white/68 md:text-base">
                  <EditableText contentKey="about.missionDesc" fallback={t('about.missionDesc')} multiline />
                </p>
              </motion.article>
              <motion.article variants={fadeInUp} className="relative overflow-hidden rounded-2xl border border-white/12 bg-white/[0.06] px-6 py-7 text-center backdrop-blur-md md:px-8">
                <div className="absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-brand to-transparent" />
                <Eye className="mx-auto mb-4 h-7 w-7 text-brand" />
                <h2 className="mb-3 text-xl font-semibold text-white"><EditableText contentKey="about.visionTitle" fallback={t('about.visionTitle')} /></h2>
                <p className="text-sm leading-relaxed text-white/68 md:text-base">
                  <EditableText contentKey="about.visionDesc" fallback={t('about.visionDesc')} multiline />
                </p>
              </motion.article>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── 2. OUR JOURNEY ─── */}
      <section ref={journeyRef} className="relative py-20 md:py-28">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-30px' }}
            variants={staggerContainer}
            className="mb-14 text-center"
          >
            <motion.span variants={fadeInUp} className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-brand">
              رحلة النشأة
            </motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl font-[family-name:var(--font-heading)]">
              <EditableText contentKey="about.journeyTitle" fallback={t('about.journeyTitle')} />
            </motion.h2>
          </motion.div>

          <div className="relative mx-auto max-w-4xl">
            <div className="absolute bottom-0 left-1/2 top-0 hidden w-px -translate-x-1/2 bg-brand/12 md:block" />
            <motion.div
              style={{ scaleY: journeyProgress }}
              className="absolute left-1/2 top-0 hidden h-full w-px origin-top -translate-x-1/2 bg-gradient-to-b from-brand via-brand/70 to-brand/20 md:block"
            />

            {[
              'تأسست صدى من فكرة وخبرة.',
              'تدريب وانتقاء نخبة في كل مجال.',
              'توسع ليشمل الفريق عدداً من نخبة المجالات.',
              'انتشار في المحافظات السورية.',
              'أثرٌ عند عملائنا، وحضورٌ يترسّخ في مجالنا.',
            ].map((stage, index) => (
              <motion.article
                key={stage}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.55 }}
                transition={{ duration: 0.55, delay: Math.min(index * 0.06, 0.18) }}
                className={`relative mb-10 flex items-center last:mb-0 ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
              >
                <div className={`w-full md:w-[calc(50%-3rem)] ${index % 2 === 0 ? 'md:pe-12' : 'md:ps-12'}`}>
                  <div className="rounded-2xl border border-brand/15 bg-background/80 px-6 py-6 text-center shadow-[0_16px_50px_rgba(0,0,0,.16)] backdrop-blur-sm md:px-8">
                    <span className="mb-3 block text-xs font-bold uppercase tracking-[0.3em] text-brand">0{index + 1}</span>
                    <p className="text-lg font-semibold leading-relaxed text-foreground md:text-xl">{stage}</p>
                  </div>
                </div>
                <div className="absolute left-1/2 top-1/2 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-brand/40 bg-background shadow-[0_0_35px_rgba(6,96,112,.18)] md:flex">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand" />
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 3. PHILOSOPHY ─── */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
            className="relative mx-auto max-w-4xl overflow-hidden rounded-2xl border border-brand/15 bg-gradient-to-br from-brand/[0.09] via-background/80 to-brand/[0.04] p-8 text-center md:p-12"
          >
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(6,96,112,.12),transparent_58%)]" />
            <blockquote className="relative text-xl font-light leading-relaxed text-foreground sm:text-2xl md:text-3xl font-[family-name:var(--font-heading)] italic">
              <EditableText contentKey="about.quote" fallback={t('about.quote')} multiline />
            </blockquote>
            <div className="relative mt-6 flex items-center justify-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-brand/30 bg-gradient-to-br from-brand/30 to-brand/10">
                <span className="text-xs font-bold text-brand">SADA</span>
              </div>
              <div className="text-start">
                <p className="text-sm font-semibold text-foreground"><EditableText contentKey="about.quoteAuthor" fallback={t('about.quoteAuthor')} /></p>
                <p className="text-xs text-muted-foreground"><EditableText contentKey="about.quoteRole" fallback={t('about.quoteRole')} /></p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="section-divider mb-16 md:mb-24" />

      {/* ─── 4. CORE VALUES ─── */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-30px' }}
            variants={staggerContainer}
            className="text-center mb-12 md:mb-16"
          >
            <motion.span
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 text-brand text-xs font-medium tracking-widest uppercase mb-6"
            >
              <EditableText contentKey="about.coreValuesBadge" fallback={t('about.coreValuesBadge')} />
            </motion.span>
            <motion.h2
              variants={fadeInUp}
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground font-[family-name:var(--font-heading)]"
            >
              <EditableText contentKey="about.coreValuesTitle" fallback={t('about.coreValuesTitle')} />
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-30px' }}
            variants={staggerContainer}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto"
          >
            {coreValueKeys.map((value) => (
              <motion.div
                key={value.titleKey}
                variants={fadeInUp}
                className="glass-card rounded-xl p-6 text-center group cursor-default"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-brand/10 border border-brand/20 mb-5 group-hover:bg-brand/20 group-hover:border-brand/40 transition-all duration-400">
                  <value.icon className="w-6 h-6 text-brand" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-3"><EditableText contentKey={value.titleKey} fallback={t(value.titleKey)} /></h3>
                <p className="text-muted-foreground text-sm leading-relaxed"><EditableText contentKey={value.descKey} fallback={t(value.descKey)} multiline /></p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-24" />

      {/* ─── 5. TEAM ─── */}
      <section id="team" className="scroll-mt-28 py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-30px' }}
            variants={staggerContainer}
            className="text-center mb-12 md:mb-16"
          >
            <motion.span
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 text-brand text-xs font-medium tracking-widest uppercase mb-6"
            >
              <EditableText contentKey="about.leadershipBadge" fallback={t('about.leadershipBadge')} />
            </motion.span>
            <motion.h2
              variants={fadeInUp}
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground font-[family-name:var(--font-heading)]"
            >
              <EditableText contentKey="about.leadershipTitle" fallback={t('about.leadershipTitle')} />
            </motion.h2>
          </motion.div>

          {teamMembers.length > 0 ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-30px' }}
              variants={staggerContainer}
              className="mx-auto grid max-w-6xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12"
            >
              {teamMembers.map((member, index) => (
                <motion.div
                  key={member.id}
                  variants={fadeInUp}
                  className={`group relative min-h-[360px] overflow-hidden rounded-2xl border border-brand/15 bg-gradient-to-b from-brand/[0.08] to-background/95 shadow-[0_18px_60px_rgba(0,0,0,.18)] sm:min-h-[390px] ${
                    teamMembers.length >= 3
                      ? index % 5 === 0
                        ? 'lg:col-span-5 lg:min-h-[430px]'
                        : index % 5 === 3
                          ? 'lg:col-span-3 lg:min-h-[390px]'
                          : 'lg:col-span-4 lg:min-h-[410px]'
                      : 'lg:col-span-4 lg:min-h-[410px]'
                  }`}
                >
                  {safeNavigationHref(member.image) ? (
                    <div className="absolute inset-x-0 top-0 h-[72%] overflow-hidden">
                      <img
                        src={safeNavigationHref(member.image) ?? undefined}
                        alt={member.name}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#06181b] via-transparent to-transparent" />
                    </div>
                  ) : (
                    <div className="absolute inset-x-0 top-0 flex h-[72%] items-center justify-center bg-[radial-gradient(circle_at_center,rgba(6,96,112,.26),rgba(6,96,112,.05)_58%,transparent)]">
                      <span className="text-5xl font-bold text-brand/70 font-[family-name:var(--font-heading)]">
                        {getInitials(member.name)}
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-x-0 bottom-0 z-10 px-5 py-5 text-center backdrop-blur-[2px]">
                    <h3 className="mb-1 text-lg font-semibold text-white"><EditableText contentKey={`team.${member.id}.name`} fallback={member.name} /></h3>
                    <p className="text-sm font-medium text-brand"><EditableText contentKey={`team.${member.id}.role`} fallback={member.role} /></p>
                    {member.bio && (
                      <p className="mx-auto mt-2 max-w-xs line-clamp-2 text-xs leading-relaxed text-white/60"><EditableText contentKey={`team.${member.id}.bio`} fallback={member.bio} multiline /></p>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg"><EditableText contentKey="about.noTeamMembers" fallback={t('common.noData') || 'No team members yet'} /></p>
            </div>
          )}
        </div>
      </section>

      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-24" />

      {/* ─── CTA ─── */}
      <section className="py-16 md:py-24">
        <div className="section-divider mb-16 md:mb-24" />
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 text-brand text-xs font-medium tracking-widest uppercase mb-6">
              <EditableText contentKey="about.joinBadge" fallback={t('about.joinBadge')} />
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-6 font-[family-name:var(--font-heading)]">
              <EditableText contentKey="about.joinTitle" fallback={t('about.joinTitle')} />
            </h2>
            <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto leading-relaxed mb-8">
              <EditableText contentKey="about.joinDescription" fallback={t('about.joinDescription')} multiline />
            </p>
            <Link
              href={buildLocalizedPath('/contact', lang)}
              className="btn-premium rounded-full px-8 h-12 text-sm font-medium transition-colors inline-flex items-center justify-center gap-2"
            >
              <EditableText contentKey="about.joinCta" fallback={t('about.joinCta')} />
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
