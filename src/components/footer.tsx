'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Linkedin, Twitter, Instagram, Dribbble, Mail, Phone, MapPin, ArrowRight, Shield, Award, Globe } from 'lucide-react'
import { navItems, APP_CONFIG } from '@/lib/config'
import { buildLocalizedPath } from '@/lib/locale'
import { toast } from '@/hooks/use-toast'
import { Input } from '@/components/ui/input'
import SocialLinks from '@/components/social-links'
import BrandLogo from '@/components/brand-logo'
import { useT } from '@/lib/i18n'
import EditableText from '@/components/editable-text'

const serviceLinkKeys = [
  'footer.servicePhotography',
  'footer.serviceEditing',
  'footer.servicePageDesign',
  'footer.servicePageManagement',
  'footer.serviceWebsites',
] as const

const trustBadges = [
  { icon: Shield, key: 'trustIso' },
  { icon: Award, key: 'trustAward' },
  { icon: Globe, key: 'trustGlobal' },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [subscribing, setSubscribing] = useState(false)
  const { t, lang } = useT()

  const serviceLinks = useMemo(() => serviceLinkKeys.map((key) => t(key)), [t])

  const getNavLink = (item: (typeof navItems)[number]) => {
    if (item.href === '/' && item.scrollTarget) {
      return buildLocalizedPath(`/#${item.scrollTarget}`, lang)
    }
    return buildLocalizedPath(item.href, lang)
  }

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return

    setSubscribing(true)
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      if (res.ok) {
        toast({ title: t('footer.toastSubscribedTitle'), description: t('footer.toastSubscribedDesc') })
        setEmail('')
      } else {
        toast({ title: t('footer.toastErrorTitle'), description: t('footer.toastErrorDesc'), variant: 'destructive' })
      }
    } catch {
      toast({ title: t('footer.toastErrorTitle'), description: t('footer.toastNetworkError'), variant: 'destructive' })
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <footer className="relative overflow-hidden noise-bg cinematic-section brand-identity-panel">
      {/* Animated gradient border at top */}
      <div className="h-[1px] w-full">
        <motion.div
          className="h-full w-full"
            style={{
            background: 'linear-gradient(90deg, transparent, var(--brand-400), var(--brand-300), var(--brand-400), transparent)',
            backgroundSize: '200% 100%',
          }}
          animate={{
            backgroundPosition: ['0% 0%', '100% 0%', '0% 0%'],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      </div>

      <div className="relative z-10 backdrop-blur-sm bg-background/90 light:bg-background/90">
        {/* Main Footer Content */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
            {/* Brand Column */}
            <div className="flex flex-col items-center text-center sm:col-span-2 sm:items-start sm:text-start lg:col-span-1">
              <BrandLogo className="mb-4" />
              <p className="hidden text-muted-foreground text-sm leading-relaxed mb-6 max-w-xs sm:block">
                <EditableText contentKey="footer.description" fallback={t('footer.description')} multiline />
              </p>
              <SocialLinks className="justify-center sm:justify-start" />
              <Link
                href={buildLocalizedPath('/contact', lang)}
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-5 text-sm font-medium text-brand transition-colors hover:bg-brand/15 sm:hidden"
              >
                <Phone className="size-4" />
                {t('footer.getInTouch')}
              </Link>

            </div>

            {/* Navigation Column */}
            <div className="hidden sm:block">
              <h4 className="text-sm font-semibold text-foreground tracking-wide uppercase mb-4">
                <EditableText contentKey="footer.navigation" fallback={t('footer.navigation')} />
              </h4>
              <ul className="space-y-2">
                {navItems.map((item) => (
                  <li key={typeof item.label === 'string' ? item.label : item.label.en}>
                      <Link
                      href={getNavLink(item)}
                      className="text-sm text-muted-foreground hover:text-brand transition-colors duration-200 min-h-[36px] flex items-center glass-crystal-interaction rounded px-1"
                    >
                      <EditableText
                        contentKey={`navigation.${item.href === '/' ? 'home' : item.href.slice(1)}`}
                        fallback={typeof item.label === 'string' ? item.label : item.label[lang]}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services Column */}
            <div className="hidden sm:block">
              <h4 className="text-sm font-semibold text-foreground tracking-wide uppercase mb-4">
                <EditableText contentKey="footer.services" fallback={t('footer.services')} />
              </h4>
              <ul className="space-y-2">
                {serviceLinks.map((service, i) => (
                  <li key={serviceLinkKeys[i]}>
                    <span className="text-sm text-muted-foreground hover:text-brand transition-colors duration-200 cursor-default min-h-[36px] flex items-center glass-crystal-interaction rounded px-1">
                      <EditableText contentKey={serviceLinkKeys[i]} fallback={service} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact + Newsletter Column */}
            <div className="hidden sm:block">
              <h4 className="text-sm font-semibold text-foreground tracking-wide uppercase mb-4">
                <EditableText contentKey="footer.getInTouch" fallback={t('footer.getInTouch')} />
              </h4>

              {/* Contact Info */}
              <div className="space-y-3 mb-6">
                <a
                  href={`mailto:${APP_CONFIG.email}`}
                  className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-brand transition-colors duration-300 glass-crystal-interaction rounded px-1"
                >
                  <Mail className="size-4 shrink-0 text-brand/60" />
                  <span dir="ltr" className="break-all">{APP_CONFIG.email}</span>
                </a>
                <a
                  href={APP_CONFIG.phoneHref}
                  className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-brand transition-colors duration-300 glass-crystal-interaction rounded px-1"
                >
                  <Phone className="size-4 shrink-0 text-brand/60" />
                  <span dir="ltr">{APP_CONFIG.phone}</span>
                </a>
              </div>

              {/* Newsletter Form */}
              <div className={`rounded-2xl border p-4 backdrop-blur-sm ${'light:border-brand/15 border-white/[0.08] bg-white/[0.03] light:bg-brand/[0.04]'}`}>
                <p className="text-xs text-muted-foreground mb-3">
                  <EditableText contentKey="footer.newsletterDesc" fallback={t('footer.newsletterDesc')} multiline />
                </p>
                <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                  <Input
                    type="email"
                    aria-label={t('footer.emailPlaceholder')}
                    placeholder={t('footer.emailPlaceholder')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-9 text-sm bg-white/[0.04] border-white/[0.08] light:bg-brand/[0.04] light:border-brand/15 placeholder:text-muted-foreground/50 focus-visible:border-brand/30 focus-visible:ring-brand/20"
                  />
                  <motion.button
                    type="submit"
                    disabled={subscribing}
                    className="shrink-0 flex items-center justify-center size-9 rounded-md bg-brand/20 text-brand border border-brand/20 hover:bg-brand/30 transition-colors disabled:opacity-50 brand-glow-accent"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    aria-label={t('footer.subscribe')}
                  >
                    <ArrowRight className="size-4" />
                  </motion.button>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-brand/[0.08] light:border-brand/[0.12]">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Copyright */}
              <div className="flex items-center gap-4">
                <p className="text-xs text-muted-foreground/60">
                  <EditableText contentKey="footer.copyrightNotice" fallback={`© ${new Date().getFullYear()} صدى.`} />
                  {' '}
                  <EditableText contentKey="footer.copyright" fallback={t('footer.copyright')} />
                </p>
                <Link
                  href={buildLocalizedPath('/privacy', lang)}
                  className="text-xs text-muted-foreground/70 underline-offset-4 transition-colors hover:text-brand hover:underline"
                >
                  {t('footer.privacyPolicy')}
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="hidden flex-wrap items-center gap-6 sm:flex">
                {trustBadges.map((badge) => (
                  <div
                    key={badge.key}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground/50"
                  >
                    <badge.icon className="size-3.5 text-brand/40" />
                    <span><EditableText contentKey={`footer.${badge.key}`} fallback={t(`footer.${badge.key}`)} /></span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
