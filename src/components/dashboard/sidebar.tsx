// ─── Dashboard Sidebar ───────────────────────────────────────────────────

'use client'

import { motion } from 'framer-motion'
import { LogOut } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useT } from '@/lib/i18n'
import { navSections } from './nav-config'

interface DashboardSidebarProps {
  activeSection: string
  onSectionChange: (section: string) => void
  onNavigateHome: () => void
  unreadCount: number
}

export function DashboardSidebar({
  activeSection,
  onSectionChange,
  onNavigateHome,
  unreadCount,
}: DashboardSidebarProps) {
  const { t } = useT()

  const labelMap: Record<string, string> = {
    overview: t('dashboard.navOverview'),
    projects: t('dashboard.navProjects'),
    messages: t('dashboard.navMessages'),
    services: t('dashboard.navServices'),
    team: t('dashboard.navTeam'),
    clients: t('dashboard.navClients'),
    testimonials: t('dashboard.navTestimonials'),
    blog: t('dashboard.navBlog'),
    settings: t('dashboard.navSettings'),
  }

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 pb-4">
        <button onClick={() => onNavigateHome()} className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-brand/20 flex items-center justify-center group-hover:bg-brand/30 transition-colors">
            <span className="text-brand font-bold text-lg">S</span>
          </div>
          <div>
            <h1 className="text-foreground font-bold text-lg tracking-wider font-[family-name:var(--font-heading)]">SADA</h1>
            <p className="text-muted-foreground text-[10px] tracking-widest uppercase">{t('dashboard.sidebarSubtitle')}</p>
          </div>
        </button>
      </div>

      <Separator className="bg-border/50" />

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navSections.map((section) => {
            const isActive = activeSection === section.id
            const Icon = section.icon
            return (
              <button
                key={section.id}
                onClick={() => onSectionChange(section.id)}
                className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group ${
                  isActive
                    ? 'text-brand bg-brand/10'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeSection"
                    className="absolute start-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-brand rounded-e-full"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
                <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-brand' : 'text-muted-foreground group-hover:text-foreground'}`} />
                <span>{labelMap[section.id]}</span>
                {section.id === 'messages' && unreadCount > 0 && (
                  <Badge className="ms-auto bg-brand-500/15 text-brand-500 border-brand-500/30 text-[10px] px-1.5">
                    {unreadCount}
                  </Badge>
                )}
              </button>
            )
          })}
        </nav>
      </ScrollArea>

      <Separator className="bg-border/50" />

      {/* Footer */}
      <div className="p-4">
        <button
          onClick={onNavigateHome}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
        >
          <LogOut className="w-[18px] h-[18px]" />
          <span>{t('dashboard.logout')}</span>
        </button>
      </div>
    </div>
  )
}
