'use client'

import { APP_CONFIG } from '@/lib/config'
import { useT } from '@/lib/i18n'
import { MessageCircle } from 'lucide-react'

const names = { instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', whatsapp: 'واتساب' }

export default function SocialLinks({ className = '' }: { className?: string }) {
  const { lang } = useT()
  return <nav aria-label={lang === 'ar' ? 'حسابات صدى' : 'SADA social accounts'} className={`flex flex-wrap gap-2 ${className}`}>
    {Object.entries(APP_CONFIG.social).map(([name, href]) => (
      <a
        key={name}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 min-h-11 rounded-lg border border-brand/20 px-3 text-sm text-foreground hover:bg-brand/10 transition-colors"
        aria-label={name === 'whatsapp' ? 'واتساب صدى' : names[name as keyof typeof names]}
      >
        {name === 'whatsapp' ? <MessageCircle className="w-5 h-5 text-brand" /> : names[name as keyof typeof names]}
      </a>
    ))}
  </nav>
}
