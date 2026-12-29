'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useTheme } from '@/lib/theme-provider'
import { useT } from '@/lib/i18n'
import EditableText from '@/components/editable-text'
import InlineCardActions from '@/components/inline-card-actions'
import { safeNavigationHref } from '@/lib/safe-link'
import { clientLogoAssets } from '@/lib/client-logo-assets'
import styles from './clients-section.module.css'

const defaultClientsAr = [
  'شركة هبطو للإنشاءات القابضة', 'مجمع حمشو وعيسى', 'ياقوت هوم', 'مطعم بروستو', 'مطعم غولدن فود',
  'مطعم ذا جريل', 'شركة هبطو للعقارات', 'عطورات غرين سويب', 'مول كسيبة للمفروشات', 'تطبيق موجود',
  'شركة المحمود للإنشاءات', 'الجامعة الدولية للعلوم والنهضة', 'مطعم الزهراء', 'مطعم تشكن عمو نزيه',
]

interface ClientCardItem {
  id?: string
  name: string
  logo?: string | null
  website?: string | null
}

export default function ClientsSection({ clients }: { clients?: ClientCardItem[] }) {
  const { t, lang } = useT()
  const { theme } = useTheme()
  const resolvedClients: ClientCardItem[] = clients && clients.length
    ? clients
    : defaultClientsAr.map((name) => ({ name }))
  const logoClients = resolvedClients.filter((client) =>
    clientLogoAssets[client.name] || safeNavigationHref(client.logo),
  )

  const renderLogoGroup = (duplicate: boolean) => (
    <div key={duplicate ? 'duplicate' : 'primary'} className={styles.marqueeGroup} aria-hidden={duplicate || undefined}>
      {logoClients.map((client) => {
        const curatedLogo = clientLogoAssets[client.name]
        const logoHref = curatedLogo?.src ?? safeNavigationHref(client.logo)
        const websiteHref = safeNavigationHref(client.website)
        const card = (
          <div className="flex h-[168px] w-[170px] flex-col items-center justify-center p-3 text-center transition-colors sm:w-[190px] md:w-[210px]">
            <div className="relative mb-3 h-[4.5rem] w-[4.5rem] shrink-0">
              {logoHref ? (
                <Image src={logoHref} alt={duplicate ? '' : client.name} fill sizes="72px" className="object-contain" style={theme === 'light' ? { filter: 'brightness(0)' } : undefined} />
              ) : (
                <span className="text-xl font-bold text-brand">{client.name.charAt(0)}</span>
              )}
            </div>
            <span className="h-12 w-full overflow-hidden text-sm font-medium leading-6 text-foreground line-clamp-2">
              {duplicate ? client.name : <EditableText contentKey={`client.${client.name}.name`} fallback={client.name} />}
            </span>
          </div>
        )

        return (
          <div key={`${client.id ?? client.name}-${duplicate ? 'copy' : 'primary'}`} className="relative shrink-0">
            {!duplicate && websiteHref ? (
              <a href={websiteHref} target="_blank" rel="noopener noreferrer" aria-label={`زيارة ${client.name}`} className="block hover:border-brand/30">
                {card}
              </a>
            ) : card}
            {!duplicate && client.id && (
              <div className="absolute end-1 top-1 z-20">
                <InlineCardActions entity="client" item={{ ...client }} />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )

  return (
    <section id="clients" className="relative py-20 md:py-28 overflow-hidden cinematic-section section-brand-depth">
      {/* Section Divider */}
      <div className="section-divider mb-16 md:mb-20" />

      {/* Creative accent background touches */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="accent-glow-orb w-[150px] h-[150px] top-[12%] left-[10%]" style={{ animationDelay: '5s' }} />
        <div className="accent-glow-orb w-[110px] h-[110px] bottom-[18%] right-[8%]" style={{ animationDelay: '2s', animationDuration: '13s' }} />
        <div className="accent-cosmic-dust" />
        <div className="accent-light-streak top-[50%] left-[40%]" style={{ animationDelay: '6s', width: '150px' }} />
      </div>

      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          className="mb-14 text-center md:mb-16"
        >
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-brand">
            <EditableText contentKey="clients.badge" fallback={t('clients.badge')} />
          </span>
          <h2 className="mb-4 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            <EditableText contentKey="clients.title" fallback={t('clients.title')} />
          </h2>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            <EditableText contentKey="clients.description" fallback={t('clients.description')} multiline />
          </p>
        </motion.div>

        <div className={`${styles.marqueeViewport} mx-auto max-w-6xl`} role="region" aria-label={t('clients.title')}>
          <div className={styles.marqueeTrack}>
            {renderLogoGroup(false)}
            {renderLogoGroup(true)}
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <InlineCardActions entity="client" addLabel="إضافة عميل" />
        </div>

        <div className="mt-12 text-center">
          <Link href="/clients" className="inline-flex h-11 items-center justify-center rounded-full border border-brand/25 px-7 text-sm font-medium text-brand transition-colors hover:border-brand/45 hover:bg-brand/[0.06]">
            <EditableText contentKey="clients.viewAll" fallback="تعرّف على عملائنا" />
          </Link>
        </div>
      </div>
    </section>
  )
}
