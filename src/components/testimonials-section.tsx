'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useCallback } from 'react'
import { Quote, ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { useT } from '@/lib/i18n'
import EditableText from '@/components/editable-text'
import InlineCardActions from '@/components/inline-card-actions'

interface TestimonialItem {
  id?: string
  name: string
  role: string
  company: string
  content: string
  rating?: number
  image?: string | null
  featured?: boolean
  order?: number
  color?: string
}

const defaultTestimonials: TestimonialItem[] = []

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('')
}

export default function TestimonialsSection({ testimonials }: { testimonials?: TestimonialItem[] }) {
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const { t, lang } = useT()
  const displayTestimonials = testimonials && testimonials.length ? testimonials : defaultTestimonials

  const next = useCallback(() => setCurrent((c) => (c + 1) % displayTestimonials.length), [displayTestimonials.length])
  const prev = useCallback(() => setCurrent((c) => (c - 1 + displayTestimonials.length) % displayTestimonials.length), [displayTestimonials.length])

  // Auto-scroll
  useEffect(() => {
    if (isPaused || displayTestimonials.length === 0) return
    const interval = setInterval(() => {
      next()
    }, 5000)
    return () => clearInterval(interval)
  }, [isPaused, next, displayTestimonials.length])

  const testimonial = displayTestimonials[current]
  if (!testimonial) return null

  return (
    <section id="testimonials" className="relative py-20 md:py-28 overflow-hidden cinematic-section accent-veil brand-aurora-sweep">
      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-20" />

      {/* Background accent & creative touches */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand/[0.03] rounded-full blur-[100px]" />
        <div className="accent-glow-orb w-[160px] h-[160px] top-[20%] right-[12%]" style={{ animationDelay: '2s' }} />
        <div className="accent-glow-orb w-[130px] h-[130px] bottom-[15%] left-[10%]" style={{ animationDelay: '5s', animationDuration: '11s' }} />
        <div className="accent-cosmic-dust" />
        <div className="accent-light-streak top-[35%] left-[20%]" style={{ animationDelay: '4s', width: '160px' }} />
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-14 md:mb-20"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 text-brand text-xs font-medium tracking-widest uppercase mb-6">
            <EditableText contentKey="testimonials.badge" fallback={t('testimonials.badge')} />
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight light:text-foreground dark:text-white mb-4 font-[family-name:var(--font-heading)]">
            <EditableText contentKey="testimonials.title" fallback={t('testimonials.title')} />
          </h2>
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="accent-line-ornament" />
            <div className="accent-diamond" />
            <div className="accent-line-ornament" />
          </div>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            <EditableText contentKey="testimonials.description" fallback={t('testimonials.description')} multiline />
          </p>
        </motion.div>

        {/* Carousel */}
        <div
          className="max-w-4xl mx-auto"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onPointerEnter={() => setIsPaused(true)}
          onPointerLeave={() => setIsPaused(false)}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 60, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -60, scale: 0.98 }}
              transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
              className="glass-quote relative p-4 md:p-12 accent-gradient-border"
            >
              {testimonial.id && (
                <div className="absolute start-3 top-3 z-20">
                  <InlineCardActions entity="testimonial" item={{ ...testimonial }} />
                </div>
              )}
              <div className="flex flex-row gap-2 md:gap-8 items-start">
                {/* Left: Client Info + Logo */}
                <div className="flex flex-col items-center gap-2 md:gap-4 shrink-0 min-w-[90px] md:min-w-[140px]">
                  <div className="text-center">
                    <p className="text-sm font-semibold text-foreground md:text-base">
                      <EditableText contentKey={`testimonial.${testimonial.id || testimonial.name}.name`} fallback={testimonial.name} />
                    </p>
                  </div>

                  {/* Star Rating with Animation */}
                  <div className="flex gap-0.5">
                    {[...Array(testimonial.rating ?? 5)].map((_, i) => (
                      <motion.div
                        key={`star-${current}-${i}`}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                          delay: 0.3 + i * 0.08,
                          duration: 0.3,
                          type: 'spring',
                          stiffness: 300,
                          damping: 15,
                        }}
                      >
                        <Star className="w-2 h-2 md:w-4 md:h-4 fill-accent-500 text-accent-500" />
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Right: Quote Content */}
                <div className="flex-1">
                  {/* Quote icon */}
                  <div className="mb-2 md:mb-4">
                    <Quote className="w-6 h-6 md:w-10 md:h-10 text-brand/20" />
                  </div>

                  {/* Content */}
                  <blockquote className="light:text-foreground dark:text-white text-sm md:text-lg leading-relaxed mb-2 md:mb-6 font-[family-name:var(--font-outfit)] font-light">
                    &ldquo;<EditableText contentKey={`testimonial.${testimonial.id || testimonial.name}.content`} fallback={testimonial.content} multiline />&rdquo;
                  </blockquote>

                  {/* Result highlight line */}
                  <div className="hidden md:flex items-center gap-2 pt-4 border-t light:border-brand/10 dark:border-white/[0.06]">
                    <div className="w-8 h-1 bg-gradient-to-r from-brand to-brand-300 rounded-full" />
                    <span className="text-brand/60 text-xs font-medium tracking-wider uppercase"><EditableText contentKey="testimonials.verifiedClient" fallback={t('testimonials.verifiedClient')} /></span>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="hidden md:flex items-center justify-between mt-10">
            {/* Dots */}
            <div className="flex gap-2">
              {displayTestimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`rounded-full transition-all duration-500 ${
                    i === current
                      ? 'bg-brand w-8 h-2'
                      : 'light:bg-brand/20 dark:bg-white/15 w-2 h-2 light:hover:bg-brand/30 dark:hover:bg-white/30'
                  }`}
                  aria-label={`Go to testimonial ${i + 1}`}
                />
              ))}
            </div>

            {/* Arrows */}
            <div className="flex gap-2">
              <button
                onClick={prev}
                className="w-10 h-10 rounded-full border light:border-brand/15 light:bg-brand/[0.04] dark:border-white/10 dark:bg-white/[0.03] flex items-center justify-center text-muted-foreground light:hover:text-foreground dark:hover:text-white hover:border-brand/30 hover:bg-brand/10 transition-all duration-300"
                aria-label="Previous testimonial"
              >
                {lang === 'ar' ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
              </button>
              <button
                onClick={next}
                className="w-10 h-10 rounded-full border light:border-brand/15 light:bg-brand/[0.04] dark:border-white/10 dark:bg-white/[0.03] flex items-center justify-center text-muted-foreground light:hover:text-foreground dark:hover:text-white hover:border-brand/30 hover:bg-brand/10 transition-all duration-300"
                aria-label="Next testimonial"
              >
                {lang === 'ar' ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <InlineCardActions entity="testimonial" addLabel="إضافة رأي عميل" />
        </div>

        {/* Client Logos Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="hidden md:flex flex-wrap justify-center gap-4 mt-16"
        >
          {displayTestimonials.map((item, i) => (
            <motion.button
              key={item.company}
              onClick={() => setCurrent(i)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-300 ${
                i === current
                  ? 'border-brand/30 bg-brand/10 text-brand'
                  : 'light:border-brand/10 light:bg-brand/[0.04] dark:border-white/[0.06] dark:bg-white/[0.02] text-muted-foreground hover:border-brand/20 hover:bg-brand/[0.04]'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className={`w-6 h-6 rounded-md bg-gradient-to-br from-accent-500/20 to-accent-500/5 flex items-center justify-center`}>
                <span className="text-[9px] font-bold text-accent-500">{item.company.charAt(0)}</span>
              </div>
              <span className="text-xs font-medium"><EditableText contentKey={`testimonial.${item.id || item.name}.company`} fallback={item.company} /></span>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </section>
  )
}