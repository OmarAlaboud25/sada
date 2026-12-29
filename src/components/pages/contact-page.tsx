'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Mail, Phone, Clock,
  Linkedin, Twitter, Instagram, Dribbble,
  Send, Loader2,
} from 'lucide-react'
import { useTheme } from '@/lib/theme-provider'
import { useT } from '@/lib/i18n'
import SocialLinks from '@/components/social-links'
import { toast } from '@/hooks/use-toast'
import { APP_CONFIG } from '@/lib/config'
import EditableText from '@/components/editable-text'
import EditableAction from '@/components/editable-action'
import PageHero from './page-hero'

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] } },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

interface FormData {
  name: string
  email: string
  company: string
  message: string
}

interface FormErrors {
  name?: string
  email?: string
  company?: string
  message?: string
}

export default function ContactPage() {
  const { t, lang } = useT()
  const { theme } = useTheme()
  const isLight = theme === 'light'
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    company: '',
    message: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const validate = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = t('contact.nameRequired')
    }

    if (!formData.email.trim()) {
      newErrors.email = t('contact.emailInvalid')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t('contact.emailInvalid')
    }

    if (!formData.company.trim()) {
      newErrors.company = t('contact.companyRequired')
    }

    if (!formData.message.trim()) {
      newErrors.message = t('contact.messageRequired')
    } else if (formData.message.trim().length < 10) {
      newErrors.message = t('contact.messageTooShort')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        toast({
          title: t('contact.toastSuccess'),
          description: t('contact.toastSuccessDesc'),
        })
        setFormData({ name: '', email: '', company: '', message: '' })
      } else {
        toast({
          title: t('common.error'),
          description: t('common.somethingWentWrong'),
          variant: 'destructive',
        })
      }
    } catch {
      toast({
          title: t('common.error'),
        description: t('common.networkError'),
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const contactDetails = [
    { icon: Mail, label: t('contact.emailLabel2'), value: APP_CONFIG.email, href: `mailto:${APP_CONFIG.email}` },
    { icon: Phone, label: t('contact.phoneLabel'), value: APP_CONFIG.phone, href: APP_CONFIG.phoneHref },
  ]

  const titleText = t('contact.title')
  const lastSpaceIdx = titleText.lastIndexOf(' ')

  return (
    <div className="relative overflow-hidden">
      <PageHero
        titleId="contact-page-title"
        badge={<EditableText contentKey="contact.badge" fallback={t('contact.badge')} />}
        title={
          <>
            <EditableText contentKey="contact.pageTitlePrefix" fallback={titleText.substring(0, lastSpaceIdx)} />
            {' '}
            <EditableText contentKey="contact.pageTitleHighlight" fallback={titleText.substring(lastSpaceIdx + 1)} />
          </>
        }
        description={<EditableText contentKey="contact.subtitle" fallback={t('contact.subtitle')} multiline />}
      />

      {/* ─── CONTACT FORM + SIDEBAR ─── */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* ─── Form ─── */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
              className="lg:col-span-2"
            >
              <form onSubmit={handleSubmit} className="glass-card rounded-xl p-6 md:p-8 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Name */}
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">
                      <EditableText contentKey="contact.nameLabel" fallback={t('contact.nameLabel')} /> <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      className={`w-full h-11 px-4 rounded-lg ${isLight ? 'bg-brand/[0.04]' : 'bg-white/[0.04]'} border text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 transition-colors ${
                        errors.name
                          ? 'border-red-400/50 focus:border-red-400/70 focus:ring-red-400/30'
                          : 'border-brand/15 focus:border-brand/40 focus:ring-brand/20'
                      }`}
                      placeholder={t('contact.namePlaceholder')}
                    />
                    {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
                      <EditableText contentKey="contact.emailLabel" fallback={t('contact.emailLabel')} /> <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      className={`w-full h-11 px-4 rounded-lg ${isLight ? 'bg-brand/[0.04]' : 'bg-white/[0.04]'} border text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 transition-colors ${
                        errors.email
                          ? 'border-red-400/50 focus:border-red-400/70 focus:ring-red-400/30'
                          : 'border-brand/15 focus:border-brand/40 focus:ring-brand/20'
                      }`}
                      placeholder={t('contact.emailPlaceholder')}
                    />
                    {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Company */}
                  <div>
                    <label htmlFor="company" className="block text-sm font-medium text-foreground mb-1.5">
                      <EditableText contentKey="contact.companyLabel" fallback={t('contact.companyLabel')} /> <span className="text-red-400">*</span>
                    </label>
                    <input
                      id="company"
                      type="text"
                      required
                      value={formData.company}
                      onChange={(e) => handleChange('company', e.target.value)}
                      className={`w-full h-11 px-4 rounded-lg ${isLight ? 'bg-brand/[0.04]' : 'bg-white/[0.04]'} border text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 transition-colors ${
                        errors.company
                          ? 'border-red-400/50 focus:border-red-400/70 focus:ring-red-400/30'
                          : 'border-brand/15 focus:border-brand/40 focus:ring-brand/20'
                      }`}
                      placeholder={t('contact.companyPlaceholder')}
                    />
                    {errors.company && <p className="text-red-400 text-xs mt-1">{errors.company}</p>}
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-foreground mb-1.5">
                    <EditableText contentKey="contact.messageLabel" fallback={t('contact.messageLabel')} /> <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    required
                    value={formData.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    className={`w-full px-4 py-3 rounded-lg ${isLight ? 'bg-brand/[0.04]' : 'bg-white/[0.04]'} border text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 transition-colors resize-none ${
                      errors.message
                        ? 'border-red-400/50 focus:border-red-400/70 focus:ring-red-400/30'
                        : 'border-brand/15 focus:border-brand/40 focus:ring-brand/20'
                    }`}
                    placeholder={t('contact.messagePlaceholder')}
                  />
                  {errors.message && <p className="text-red-400 text-xs mt-1">{errors.message}</p>}
                </div>

                {/* Submit */}
                {submitting ? (
                  <button
                    type="submit"
                    disabled
                    className="btn-premium w-full sm:w-auto rounded-lg px-8 h-12 text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t('common.sending')}
                  </button>
                ) : (
                  <EditableAction contentKey="contact.submitButton" fallback={t('contact.submitButton')} className="w-full sm:w-auto">
                    {(label) => (
                      <button
                        type="submit"
                        className="btn-premium w-full sm:w-auto rounded-lg px-8 h-12 text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {label}
                        <Send className="w-4 h-4" />
                      </button>
                    )}
                  </EditableAction>
                )}
              </form>
            </motion.div>

            {/* ─── Sidebar ─── */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
              className="space-y-6"
            >
              {/* Contact Details */}
              <div className="glass-card rounded-xl p-6 space-y-5">
                <h3 className="text-lg font-semibold text-foreground"><EditableText contentKey="contact.contactDetails" fallback={t('contact.contactDetails')} /></h3>
                {contactDetails.map((item) => (
                  <div key={item.label} className="flex items-start gap-3">
                    <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-lg bg-brand/10 border border-brand/20">
                      <item.icon className="w-4 h-4 text-brand" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        <EditableText contentKey={`contact.detail.${item.label}`} fallback={item.label} />
                      </p>
                      {item.href ? (
                        <a href={item.href} dir="ltr" className="inline-block break-all text-sm text-foreground hover:text-brand transition-colors">
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-sm text-foreground">{item.value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Response */}
              <div className="glass-card rounded-xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-lg bg-brand/10 border border-brand/20">
                    <Clock className="w-4 h-4 text-brand" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground"><EditableText contentKey="contact.quickResponse" fallback={t('contact.quickResponse')} /></h3>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  <EditableText contentKey="contact.quickResponseDesc" fallback={t('contact.quickResponseDesc')} multiline />
                </p>
              </div>

              <div className="glass-card rounded-xl p-6"><SocialLinks /></div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  )
}
