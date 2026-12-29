// ─── Dashboard Page ───────────────────────────────────────────────────────
// Orchestrator — imports and renders modular dashboard sections.
// Uses URL searchParams for section navigation (back-button + deep-link support).

'use client'

import { useState, useCallback } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { signOut } from 'next-auth/react'
import { Menu, X, Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useT } from '@/lib/i18n'
import { buildLocalizedPath, stripLocalePrefix } from '@/lib/locale'

// Dashboard modules
import { DashboardSidebar } from '@/components/dashboard/sidebar'
import { OverviewSection } from '@/components/dashboard/overview-section'
import { ProjectsSection } from '@/components/dashboard/projects-section'
import { MessagesSection } from '@/components/dashboard/messages-section'
import { ServicesSection, TeamSection, ClientsSection, TestimonialsSection, BlogSection, SettingsSection } from '@/components/dashboard/sections'
import { useDashboardData, updateItem } from '@/components/dashboard/use-dashboard-data'
import type { ModalState, Project, Service, TeamMember, Client, BlogPost } from '@/components/dashboard/types'

const VALID_SECTIONS = ['overview', 'projects', 'messages', 'services', 'team', 'clients', 'testimonials', 'blog', 'settings'] as const
type SectionId = (typeof VALID_SECTIONS)[number]

function isValidSection(val: string | null): val is SectionId {
  return val !== null && (VALID_SECTIONS as readonly string[]).includes(val)
}

// ─── Main Component ──────────────────────────────────────────────────────

export default function DashboardPage() {
  const { t, lang } = useT()
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const currentPath = stripLocalePrefix(pathname)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // ─── Section state from URL ────────────────────────────────────────────
  // Read initial section from URL, fallback to 'overview'
  const sectionParam = searchParams.get('section')
  const activeSection: SectionId = isValidSection(sectionParam) ? sectionParam : 'overview'

  // Sync state → URL (avoids unnecessary URL writes)
  const setActiveSection = useCallback((section: SectionId) => {
    const params = new URLSearchParams(searchParams.toString())
    if (section === 'overview') {
      params.delete('section')
    } else {
      params.set('section', section)
    }
    const newUrl = params.toString() ? `${currentPath}?${params.toString()}` : currentPath
    router.replace(buildLocalizedPath(newUrl, lang), { scroll: false })
  }, [searchParams, currentPath, router, lang])

  // ─── Data hook — per-section loading states ────────────────────────────
  const {
    loadingStats, loadingProjects, loadingMessages, loadingServices,
    loadingTeam, loadingClients, loadingTestimonials, loadingBlogPosts,
    stats, projects, messages, services, team, clients, testimonials, blogPosts,
    deleteDialog, setDeleteDialog, handleDelete,
    fetchStats, fetchProjects, fetchMessages, fetchServices, fetchTeam, fetchClients, fetchTestimonials, fetchBlogPosts,
  } = useDashboardData()

  // Modal states
  const [projectModal, setProjectModal] = useState<ModalState<Project>>({ open: false, mode: 'add', data: null })
  const [serviceModal, setServiceModal] = useState<ModalState<Service>>({ open: false, mode: 'add', data: null })
  const [teamModal, setTeamModal] = useState<ModalState<TeamMember>>({ open: false, mode: 'add', data: null })
  const [clientModal, setClientModal] = useState<ModalState<Client>>({ open: false, mode: 'add', data: null })

  // Nav label map
  const navLabelMap: Record<string, string> = {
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

  // ─── Initial Loading (first mount) ──────────────────────────────────
  const isInitialLoading = loadingStats && loadingProjects && loadingMessages

  if (isInitialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-brand/20 flex items-center justify-center animate-pulse">
            <span className="text-brand font-bold text-xl">S</span>
          </div>
          <p className="text-muted-foreground text-sm animate-pulse">{t('dashboard.loading')}</p>
        </div>
      </div>
    )
  }

  // ─── Section Render ──────────────────────────────────────────────────

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <OverviewSection
            stats={stats}
            projects={projects}
            messages={messages}
            services={services}
            loadingStats={loadingStats}
            loadingProjects={loadingProjects}
            loadingMessages={loadingMessages}
            loadingServices={loadingServices}
            onNavigateTo={(s: string) => setActiveSection(s as SectionId)}
            onOpenProjectModal={() => setProjectModal({ open: true, mode: 'add', data: null })}
            onOpenServiceModal={() => setServiceModal({ open: true, mode: 'add', data: null })}
            onOpenTeamModal={() => setTeamModal({ open: true, mode: 'add', data: null })}
            onMarkMessageRead={(id) => {
              updateItem('contact', id, { read: true }).then(() => { fetchMessages(); fetchStats() }).catch(() => {})
            }}
          />
        )
      case 'projects':
        return (
          <ProjectsSection
            projects={projects}
            loading={loadingProjects}
            onProjectSaved={() => { fetchProjects(); fetchStats() }}
            onDelete={(type, id, name) => setDeleteDialog({ open: true, type, id, name })}
            sectionLabel={navLabelMap.projects}
          />
        )
      case 'messages':
        return (
          <MessagesSection
            messages={messages}
            stats={stats}
            sectionLabel={navLabelMap.messages}
            loading={loadingMessages}
            onRefresh={fetchMessages}
            onRefreshStats={fetchStats}
            onDelete={(type, id, name) => setDeleteDialog({ open: true, type, id, name })}
          />
        )
      case 'services':
        return (
          <ServicesSection
            services={services}
            sectionLabel={navLabelMap.services}
            loading={loadingServices}
            onRefresh={fetchServices}
            onDelete={(type, id, name) => setDeleteDialog({ open: true, type, id, name })}
          />
        )
      case 'team':
        return (
          <TeamSection
            team={team}
            sectionLabel={navLabelMap.team}
            loading={loadingTeam}
            onRefresh={fetchTeam}
            onDelete={(type, id, name) => setDeleteDialog({ open: true, type, id, name })}
          />
        )
      case 'clients':
        return (
          <ClientsSection
            clients={clients}
            sectionLabel={navLabelMap.clients}
            loading={loadingClients}
            onRefresh={fetchClients}
            onRefreshStats={fetchStats}
            onDelete={(type, id, name) => setDeleteDialog({ open: true, type, id, name })}
          />
        )
      case 'testimonials':
        return (
          <TestimonialsSection
            testimonials={testimonials}
            sectionLabel={navLabelMap.testimonials}
            loading={loadingTestimonials}
            onRefresh={fetchTestimonials}
            onDelete={(type, id, name) => setDeleteDialog({ open: true, type, id, name })}
          />
        )
      case 'blog':
        return (
          <BlogSection
            blogPosts={blogPosts}
            sectionLabel={navLabelMap.blog}
            loading={loadingBlogPosts}
            onRefresh={fetchBlogPosts}
            onRefreshStats={fetchStats}
            onDelete={(type, id, name) => setDeleteDialog({ open: true, type, id, name })}
          />
        )
      case 'settings':
        return <SettingsSection sectionLabel={navLabelMap.settings} />
      default:
        return null
    }
  }

  // ─── Main Layout ────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background relative" style={{
      backgroundImage: 'radial-gradient(circle, rgba(6,96,112,0.06) 1px, transparent 1px)',
      backgroundSize: '24px 24px',
    }}>
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 start-0 bottom-0 w-[260px] z-50 lg:hidden glass-sidebar"
            >
              <button onClick={() => setSidebarOpen(false)} className="absolute top-4 end-4 text-muted-foreground hover:text-foreground" aria-label="Close menu">
                <X className="w-5 h-5" />
              </button>
              <DashboardSidebar
                activeSection={activeSection}
                onSectionChange={(id) => { setActiveSection(id as SectionId); setSidebarOpen(false) }}
                onNavigateHome={() => signOut({ callbackUrl: buildLocalizedPath('/', lang) })}
                unreadCount={stats?.unreadMessages ?? 0}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:top-0 lg:start-0 lg:bottom-0 lg:w-[260px] lg:block glass-sidebar z-40">
        <DashboardSidebar
          activeSection={activeSection}
          onSectionChange={(id) => setActiveSection(id as SectionId)}
          onNavigateHome={() => signOut({ callbackUrl: buildLocalizedPath('/', lang) })}
          unreadCount={stats?.unreadMessages ?? 0}
        />
      </aside>

      {/* Main Content */}
      <div className="lg:ms-[260px] relative z-20 overflow-x-hidden">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 glass-sidebar border-b border-white/[0.06]">
          <div className="flex items-center justify-between px-4 py-3 lg:px-8">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="lg:hidden text-muted-foreground hover:text-foreground" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
                <Menu className="w-5 h-5" />
              </Button>
              <div>
                <h2 className="text-foreground font-semibold text-sm">{navLabelMap[activeSection] || activeSection}</h2>
                <p className="text-muted-foreground text-[10px]">{t('dashboard.sidebarSubtitle')}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground" aria-label={t('dashboard.notifications')}>
                <Bell className="w-4 h-4" />
                {stats && stats.unreadMessages > 0 && (
                  <span className="absolute -top-0.5 -end-0.5 w-4 h-4 bg-brand rounded-full text-[9px] text-background flex items-center justify-center font-bold">
                    {stats.unreadMessages}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </header>

        {/* Section Content */}
        <main className="p-4 lg:p-8 overflow-x-hidden">
          <div className="mx-auto w-full max-w-[calc(100%-2rem)] lg:max-w-[calc(100%-4rem)]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderSection()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => { if (!open) setDeleteDialog({ open: false, type: '', id: '', name: '' }) }}>
        <AlertDialogContent className="glass-strong border-border/50">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">{t('dashboard.confirmDeletion')}</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {t('dashboard.confirmDeletionDesc').replace('{name}', deleteDialog.name)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border/50 text-muted-foreground">{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 text-white">
              {t('common.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
