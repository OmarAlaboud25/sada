'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useRef, type MouseEvent, type ReactNode } from 'react'
import { Diamond, Palette, Code2, TrendingUp, Film, BarChart3, ArrowUpRight, Camera, Clapperboard, Monitor } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { services as defaultServices } from '@/lib/data'
import Link from 'next/link'
import { buildLocalizedPath } from '@/lib/locale'
import EditableText from '@/components/editable-text'
import InlineCardActions from '@/components/inline-card-actions'

interface ServiceItem {
  id?: string
  title: string
  slug?: string
  description: string
  icon: string
  published?: boolean
  order?: number
}

const iconMap: Record<string, ReactNode> = {
  Diamond: <Diamond className="w-6 h-6" />,
  Palette: <Palette className="w-6 h-6" />,
  Code2: <Code2 className="w-6 h-6" />,
  TrendingUp: <TrendingUp className="w-6 h-6" />,
  Film: <Film className="w-6 h-6" />,
  BarChart3: <BarChart3 className="w-6 h-6" />,
}

function TiltCard({ children, index }: { children: ReactNode; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 20 })
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 20 })

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    x.set(px)
    y.set(py)
  }

  function handleMouseLeave() {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.4, 0, 0.2, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, perspective: 1000, transformStyle: 'preserve-3d' }}
      className="glass-card crystal-card crystal-reflection accent-gradient-border rounded-2xl p-6 md:p-8 group cursor-pointer relative overflow-visible min-h-[300px]"
    >
      <div className="accent-corner accent-corner-tr top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="accent-corner accent-corner-bl bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      {children}
    </motion.div>
  )
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

export default function ServicesPreview({ services }: { services?: ServiceItem[] }) {
  const { t, lang } = useT()
  const displayServices = (services && services.length ? services : defaultServices).slice(0, 3)

  return (
    <section id="services" className="relative py-20 md:py-28 overflow-hidden cinematic-section section-brand-depth dual-glow-orbit">
      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-20" />

      {/* Creative accent background touches */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="accent-glow-orb w-[180px] h-[180px] top-[15%] left-[8%]" style={{ animationDelay: '4s' }} />
        <div className="accent-glow-orb w-[140px] h-[140px] bottom-[25%] right-[5%]" style={{ animationDelay: '1s', animationDuration: '12s' }} />
        <div className="accent-cosmic-dust" />
        <div className="accent-energy-swirl w-[250px] h-[250px] top-[5%] right-[20%]" style={{ animationDuration: '28s', opacity: 0.3 }} />
      </div>

      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-14 md:mb-20"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 text-brand text-xs font-medium tracking-widest uppercase mb-6 brand-glow-accent">
            <EditableText contentKey="services.badge" fallback={t('services.badge')} />
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4 font-[family-name:var(--font-heading)]">
            <EditableText contentKey="services.title" fallback={t('services.title')} className="text-gradient-animated" />
          </h2>
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="accent-line-ornament" />
            <div className="accent-diamond" />
            <div className="accent-line-ornament" />
          </div>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            <EditableText contentKey="services.description" fallback={t('services.description')} multiline />
          </p>
        </motion.div>

        {/* Service Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayServices.map((service, index) => (
            <div key={`${service.title}-${index}`} className="relative">
            <Link href={buildLocalizedPath('/services', lang)}>
              <TiltCard index={index}>
                <span className="absolute left-5 top-5 text-sm font-bold tracking-[0.2em] text-brand/70">0{index + 1}</span>

                {index === 0 ? (
                  <div className="absolute -right-3 -top-7 h-28 w-40 rotate-6 rounded-2xl border border-brand/25 bg-gradient-to-br from-brand/25 to-black/50 p-3 shadow-[0_18px_35px_rgba(0,0,0,.32)]">
                    <div className="relative h-full rounded-xl border border-white/10 bg-black/35">
                      <div className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-brand/35 bg-black/70">
                        <Camera className="h-7 w-7 text-brand-300" />
                      </div>
                    </div>
                  </div>
                ) : index === 1 ? (
                  <div className="absolute -right-3 -top-7 h-24 w-44 -rotate-3 rounded-lg border border-white/10 bg-black/75 p-3 shadow-[0_18px_35px_rgba(0,0,0,.32)]">
                    <div className="h-full overflow-hidden rounded border border-brand/25 bg-[linear-gradient(90deg,rgba(255,255,255,.10)_0_8px,transparent_8px_18px)] bg-[length:18px_100%]">
                      <div className="mx-3 mt-5 flex h-8 items-center justify-center border-y border-brand/30"><Clapperboard className="h-5 w-5 text-brand-300" /></div>
                    </div>
                  </div>
                ) : (
                  <div className="absolute -right-2 -top-7 h-28 w-40 rotate-3 rounded-xl border border-brand/20 bg-gradient-to-br from-brand/20 to-black/60 p-3 shadow-[0_18px_35px_rgba(0,0,0,.32)]">
                    <div className="h-[72px] rounded-lg border border-white/10 bg-black/50 p-2">
                      <Monitor className="mx-auto h-10 w-10 text-brand-300" />
                    </div>
                    <div className="mx-auto mt-1 h-2 w-16 rounded-full bg-brand/25" />
                  </div>
                )}

                <div className="mt-20">
                  <h3 className="mb-3 text-xl font-semibold text-foreground">
                    <EditableText contentKey={`service.${('slug' in service ? service.slug : '') || service.title}.title`} fallback={service.title} />
                  </h3>
                  <p className="mb-4 text-sm leading-7 text-muted-foreground">
                    <EditableText contentKey={`service.${('slug' in service ? service.slug : '') || service.title}.description`} fallback={service.description} multiline />
                  </p>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-brand"><EditableText contentKey="services.discoverDetails" fallback="اكتشف التفاصيل" /> <ArrowUpRight className="h-4 w-4" /></span>
                </div>
              </TiltCard>
            </Link>
            {typeof ('id' in service ? service.id : undefined) === 'string' && (
              <div className="absolute end-3 top-3 z-20">
                <InlineCardActions entity="service" item={{ ...service }} />
              </div>
            )}
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <InlineCardActions entity="service" addLabel="إضافة خدمة" />
        </div>
      </div>
    </section>
  )
}
