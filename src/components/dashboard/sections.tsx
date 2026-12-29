// ─── Remaining Dashboard Sections ─────────────────────────────────────────
// Services, Team, Clients, Testimonials, Blog, Settings

'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  BookOpen,
  Briefcase,
  Users,
  Bell,
  Shield,
  AlertTriangle,
  FolderKanban,
  Building2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useT } from '@/lib/i18n'
import { createItem, updateItem } from './use-dashboard-data'
import type { Service, TeamMember, Client, Testimonial, BlogPost, ModalState } from './types'
import {
  ServiceFormModal,
  TeamFormModal,
  ClientFormModal,
  TestimonialFormModal,
  BlogFormModal,
} from './crud-modals'

// ─── Reusable Empty State Component ───────────────────────────────────────

function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  loading = false,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => void
  loading?: boolean
}) {
  return (
    <Card className="glass-card p-8 text-center">
      {loading ? (
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-4 w-32 rounded" />
          <Skeleton className="h-3 w-48 rounded" />
          {actionLabel && <Skeleton className="h-9 w-32 rounded-lg" />}
        </div>
      ) : (
        <>
          <Icon className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm font-medium">{title}</p>
          {description && <p className="text-muted-foreground/60 text-xs mt-1 max-w-xs mx-auto">{description}</p>}
          {actionLabel && onAction && (
            <Button variant="outline" className="mt-4 border-brand/30 text-brand hover:bg-brand/10" onClick={onAction}>
              <Plus className="w-4 h-4 me-1" /> {actionLabel}
            </Button>
          )}
        </>
      )}
    </Card>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// Services Section
// ═══════════════════════════════════════════════════════════════════════════

interface ServicesSectionProps {
  services: Service[]
  sectionLabel: string
  loading?: boolean
  onRefresh: () => void
  onDelete: (type: string, id: string, name: string) => void
}

export function ServicesSection({ services, sectionLabel, loading, onRefresh, onDelete }: ServicesSectionProps) {
  const { t } = useT()
  const [modal, setModal] = useState<ModalState<Service>>({ open: false, mode: 'add', data: null })

  const handleSave = async (data: Record<string, unknown>) => {
    try {
      if (modal.mode === 'add') {
        await createItem('services', data)
        toast.success(t('dashboard.serviceCreated'))
      } else {
        await updateItem('services', modal.data!.id, data)
        toast.success(t('dashboard.serviceUpdated'))
      }
      onRefresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('dashboard.failedToSaveService'))
      return
    }
    setModal({ open: false, mode: 'add', data: null })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-foreground text-xl font-bold font-[family-name:var(--font-heading)]">{sectionLabel}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('dashboard.totalServices').replace('{n}', String(services.length))}</p>
        </div>
        <Button onClick={() => setModal({ open: true, mode: 'add', data: null })} className="btn-primary text-white">
          <Plus className="w-4 h-4 me-1" /> {t('dashboard.addService')}
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card rounded-xl p-4 flex items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40 rounded" />
                <Skeleton className="h-3 w-56 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : services.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={t('dashboard.noServices')}
          description={t('dashboard.noServicesDesc')}
          actionLabel={t('dashboard.addFirstService')}
          onAction={() => setModal({ open: true, mode: 'add', data: null })}
        />
      ) : (
        <div className="grid gap-3 min-w-0 w-full">
          {services.map((service) => (
            <div key={service.id} className="glass-card rounded-xl p-4 flex flex-col lg:flex-row items-start lg:items-center gap-4 min-w-0 w-full max-w-full overflow-hidden">
              <div className="w-10 h-10 rounded-lg bg-brand/15 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5 text-brand" />
              </div>
              <div className="flex-1 min-w-0 max-w-full">
                <p className="text-foreground font-medium text-sm break-words">{service.title}</p>
                <p className="text-muted-foreground text-xs line-clamp-2 break-words max-w-full">{service.description}</p>
              </div>
              <div className="flex flex-col items-start lg:items-end gap-2 shrink-0 min-w-0 max-w-full w-full lg:w-auto">
                <Badge variant="outline" className="text-[10px] border-border/50 max-w-full truncate w-full lg:w-auto">{service.icon}</Badge>
                <div className="flex flex-wrap items-center gap-1 flex-shrink-0 max-w-full w-full lg:w-auto">
                  <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-brand" onClick={() => setModal({ open: true, mode: 'edit', data: service })} aria-label={t('common.edit')}>
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-destructive" onClick={() => onDelete('service', service.id, service.title)} aria-label={t('common.delete')}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ServiceFormModal key={`${modal.open ? 'open' : 'closed'}:${modal.mode}:${modal.data?.id ?? 'new'}`} modal={modal} onClose={() => setModal({ open: false, mode: 'add', data: null })} onSave={handleSave} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// Team Section
// ═══════════════════════════════════════════════════════════════════════════

interface TeamSectionProps {
  team: TeamMember[]
  sectionLabel: string
  loading?: boolean
  onRefresh: () => void
  onDelete: (type: string, id: string, name: string) => void
}

export function TeamSection({ team, sectionLabel, loading, onRefresh, onDelete }: TeamSectionProps) {
  const { t } = useT()
  const [modal, setModal] = useState<ModalState<TeamMember>>({ open: false, mode: 'add', data: null })

  const handleSave = async (data: Record<string, unknown>) => {
    try {
      if (modal.mode === 'add') {
        await createItem('team', data)
        toast.success(t('dashboard.teamMemberAdded'))
      } else {
        await updateItem('team', modal.data!.id, data)
        toast.success(t('dashboard.teamMemberUpdated'))
      }
      onRefresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('dashboard.failedToSaveTeamMember'))
      return
    }
    setModal({ open: false, mode: 'add', data: null })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-foreground text-xl font-bold font-[family-name:var(--font-heading)]">{sectionLabel}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('dashboard.totalMembers').replace('{n}', String(team.length))}</p>
        </div>
        <Button onClick={() => setModal({ open: true, mode: 'add', data: null })} className="btn-primary text-white">
          <Plus className="w-4 h-4 me-1" /> {t('dashboard.addMember')}
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card rounded-xl p-4 flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-28 rounded" />
                <Skeleton className="h-3 w-20 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : team.length === 0 ? (
        <EmptyState
          icon={Users}
          title={t('dashboard.noTeamMembers')}
          description={t('dashboard.noTeamMembersDesc')}
          actionLabel={t('dashboard.addFirstMember')}
          onAction={() => setModal({ open: true, mode: 'add', data: null })}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {team.map((member) => (
            <div key={member.id} className="glass-card rounded-xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-brand/15 flex items-center justify-center shrink-0 text-brand font-bold text-lg">
                {member.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-foreground font-medium text-sm">{member.name}</p>
                <p className="text-muted-foreground text-xs">{member.role}</p>
                {member.bio && <p className="text-muted-foreground/70 text-xs truncate mt-0.5">{member.bio}</p>}
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-brand" onClick={() => setModal({ open: true, mode: 'edit', data: member })} aria-label={t('common.edit')}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-destructive" onClick={() => onDelete('team', member.id, member.name)} aria-label={t('common.delete')}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <TeamFormModal key={`${modal.open ? 'open' : 'closed'}:${modal.mode}:${modal.data?.id ?? 'new'}`} modal={modal} onClose={() => setModal({ open: false, mode: 'add', data: null })} onSave={handleSave} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// Clients Section
// ═══════════════════════════════════════════════════════════════════════════

interface ClientsSectionProps {
  clients: Client[]
  sectionLabel: string
  loading?: boolean
  onRefresh: () => void
  onRefreshStats: () => void
  onDelete: (type: string, id: string, name: string) => void
}

export function ClientsSection({ clients, sectionLabel, loading, onRefresh, onRefreshStats, onDelete }: ClientsSectionProps) {
  const { t } = useT()
  const [modal, setModal] = useState<ModalState<Client>>({ open: false, mode: 'add', data: null })

  const handleSave = async (data: Record<string, unknown>) => {
    try {
      if (modal.mode === 'add') {
        await createItem('clients', data)
        toast.success(t('dashboard.clientAdded'))
      } else {
        await updateItem('clients', modal.data!.id, data)
        toast.success(t('dashboard.clientUpdated'))
      }
      onRefresh()
      onRefreshStats()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('dashboard.failedToSaveClient'))
      return
    }
    setModal({ open: false, mode: 'add', data: null })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-foreground text-xl font-bold font-[family-name:var(--font-heading)]">{sectionLabel}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('dashboard.totalClients').replace('{n}', String(clients.length))}</p>
        </div>
        <Button onClick={() => setModal({ open: true, mode: 'add', data: null })} className="btn-primary text-white">
          <Plus className="w-4 h-4 me-1" /> {t('dashboard.addClient')}
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-card rounded-xl p-4 flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : clients.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={t('dashboard.noClients')}
          description={t('dashboard.noClientsDesc')}
          actionLabel={t('dashboard.addFirstClient')}
          onAction={() => setModal({ open: true, mode: 'add', data: null })}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((client) => (
            <div key={client.id} className="glass-card rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-brand/15 flex items-center justify-center shrink-0 text-brand font-bold">
                {client.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-foreground font-medium text-sm">{client.name}</p>
                {client.featured && <Badge className="bg-brand/20 text-brand border-brand/30 text-[10px]">{t('dashboard.featured')}</Badge>}
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-brand" onClick={() => setModal({ open: true, mode: 'edit', data: client })} aria-label={t('common.edit')}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-destructive" onClick={() => onDelete('client', client.id, client.name)} aria-label={t('common.delete')}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ClientFormModal key={`${modal.open ? 'open' : 'closed'}:${modal.mode}:${modal.data?.id ?? 'new'}`} modal={modal} onClose={() => setModal({ open: false, mode: 'add', data: null })} onSave={handleSave} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// Testimonials Section
// ═══════════════════════════════════════════════════════════════════════════

interface TestimonialsSectionProps {
  testimonials: Testimonial[]
  sectionLabel: string
  loading?: boolean
  onRefresh: () => void
  onDelete: (type: string, id: string, name: string) => void
}

export function TestimonialsSection({ testimonials, sectionLabel, loading, onRefresh, onDelete }: TestimonialsSectionProps) {
  const { t } = useT()
  const [modal, setModal] = useState<ModalState<Testimonial>>({ open: false, mode: 'add', data: null })

  const handleSave = async (data: Record<string, unknown>) => {
    try {
      if (modal.mode === 'add') {
        await createItem('testimonials', data)
        toast.success(t('dashboard.testimonialAdded'))
      } else {
        await updateItem('testimonials', modal.data!.id, data)
        toast.success(t('dashboard.testimonialUpdated'))
      }
      onRefresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('dashboard.failedToSaveTestimonial'))
      return
    }
    setModal({ open: false, mode: 'add', data: null })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-foreground text-xl font-bold font-[family-name:var(--font-heading)]">{sectionLabel}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('dashboard.totalTestimonials').replace('{n}', String(testimonials.length))}</p>
        </div>
        <Button onClick={() => setModal({ open: true, mode: 'add', data: null })} className="btn-primary text-white">
          <Plus className="w-4 h-4 me-1" /> {t('dashboard.addTestimonial')}
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card rounded-xl p-4">
              <div className="flex items-start gap-4">
                <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-28 rounded" />
                  <Skeleton className="h-3 w-48 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : testimonials.length === 0 ? (
        <EmptyState
          icon={Star}
          title={t('dashboard.noTestimonials')}
          description={t('dashboard.noTestimonialsDesc')}
          actionLabel={t('dashboard.addFirstTestimonial')}
          onAction={() => setModal({ open: true, mode: 'add', data: null })}
        />
      ) : (
        <div className="grid gap-3">
          {testimonials.map((tItem) => (
            <div key={tItem.id} className="glass-card rounded-xl p-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-brand/15 flex items-center justify-center shrink-0 text-brand font-bold">
                  {tItem.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-foreground font-medium text-sm">{tItem.name}</p>
                    <span className="text-muted-foreground text-xs">{tItem.role}, {tItem.company}</span>
                    {tItem.featured && <Badge className="bg-brand/20 text-brand border-brand/30 text-[10px]">{t('dashboard.featured')}</Badge>}
                  </div>
                  <p className="text-muted-foreground text-xs mt-1 line-clamp-2">{tItem.content}</p>
                  <div className="flex gap-0.5 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < tItem.rating ? 'text-brand fill-brand' : 'text-muted-foreground/20'}`} />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-brand" onClick={() => setModal({ open: true, mode: 'edit', data: tItem })} aria-label={t('common.edit')}>
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-destructive" onClick={() => onDelete('testimonial', tItem.id, tItem.name)} aria-label={t('common.delete')}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <TestimonialFormModal key={`${modal.open ? 'open' : 'closed'}:${modal.mode}:${modal.data?.id ?? 'new'}`} modal={modal} onClose={() => setModal({ open: false, mode: 'add', data: null })} onSave={handleSave} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// Blog Section
// ═══════════════════════════════════════════════════════════════════════════

import type { BlogFormState } from './types'

interface BlogSectionProps {
  blogPosts: BlogPost[]
  sectionLabel: string
  loading?: boolean
  onRefresh: () => void
  onRefreshStats: () => void
  onDelete: (type: string, id: string, name: string) => void
}

export function BlogSection({ blogPosts, sectionLabel, loading, onRefresh, onRefreshStats, onDelete }: BlogSectionProps) {
  const { t } = useT()
  const [modal, setModal] = useState<ModalState<BlogPost>>({ open: false, mode: 'add', data: null })

  const handleSave = async (data: BlogFormState) => {
    try {
      if (modal.mode === 'add') {
        await createItem('blog', data as unknown as Record<string, unknown>)
        toast.success(t('dashboard.blogPostCreated'))
      } else {
        await updateItem('blog', modal.data!.id, data as unknown as Record<string, unknown>)
        toast.success(t('dashboard.blogPostUpdated'))
      }
      onRefresh()
      onRefreshStats()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('dashboard.failedToSaveBlogPost'))
      return
    }
    setModal({ open: false, mode: 'add', data: null })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-foreground text-xl font-bold font-[family-name:var(--font-heading)]">{t('dashboard.blogPosts')}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('dashboard.totalPosts').replace('{n}', String(blogPosts.length))}</p>
        </div>
        <Button onClick={() => setModal({ open: true, mode: 'add', data: null })} className="btn-primary text-white">
          <Plus className="w-4 h-4 me-1" /> {t('dashboard.addPost')}
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card rounded-xl p-4 flex items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48 rounded" />
                <Skeleton className="h-3 w-24 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : blogPosts.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={t('dashboard.noBlogPosts')}
          description={t('dashboard.noBlogPostsDesc')}
          actionLabel={t('dashboard.addFirstPost')}
          onAction={() => setModal({ open: true, mode: 'add', data: null })}
        />
      ) : (
        <div className="grid gap-3">
          {blogPosts.map((post) => (
            <div key={post.id} className="glass-card rounded-xl p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-brand/15 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 text-brand" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-foreground font-medium text-sm">{post.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  {post.category && <Badge variant="outline" className="text-[10px] border-border/50">{post.category}</Badge>}
                  <span className="text-muted-foreground/60 text-[10px]">{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-brand" onClick={() => setModal({ open: true, mode: 'edit', data: post })} aria-label={t('common.edit')}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-destructive" onClick={() => onDelete('blog', post.id, post.title)} aria-label={t('common.delete')}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <BlogFormModal key={`${modal.open ? 'open' : 'closed'}:${modal.mode}:${modal.data?.id ?? 'new'}`} modal={modal} onClose={() => setModal({ open: false, mode: 'add', data: null })} onSave={handleSave} />
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// Settings Section
// ═══════════════════════════════════════════════════════════════════════════

interface SettingsSectionProps {
  sectionLabel: string
}

export function SettingsSection({ sectionLabel }: SettingsSectionProps) {
  const { t } = useT()
  const [notifications, setNotifications] = useState({ email: true, push: false, sms: false })

  return (
    <div className="space-y-6">
      <h2 className="text-foreground text-xl font-bold font-[family-name:var(--font-heading)]">{sectionLabel}</h2>

      {/* Profile Card */}
      <Card className="glass-card p-6">
        <h3 className="text-foreground font-semibold text-sm mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-brand" /> {t('dashboard.profile')}
        </h3>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-brand/15 flex items-center justify-center text-brand font-bold text-2xl">
            A
          </div>
          <div>
            <p className="text-foreground font-medium">{t('dashboard.admin')}</p>
            <p className="text-muted-foreground text-sm">admin@sada.agency</p>
            <Badge className="mt-1 bg-brand/20 text-brand border-brand/30 text-[10px]">{t('dashboard.superAdmin')}</Badge>
          </div>
        </div>
      </Card>

      {/* Notifications */}
      <Card className="glass-card p-6">
        <h3 className="text-foreground font-semibold text-sm mb-4 flex items-center gap-2">
          <Bell className="w-4 h-4 text-brand" /> {t('dashboard.notifications')}
        </h3>
        <div className="space-y-4">
          {[
            { key: 'email' as const, label: t('settings.emailNotifications'), desc: t('settings.emailNotificationsDesc') },
            { key: 'push' as const, label: t('settings.pushNotifications'), desc: t('settings.pushNotificationsDesc') },
            { key: 'sms' as const, label: t('settings.smsNotifications'), desc: t('settings.smsNotificationsDesc') },
          ].map((item) => (
            <div key={item.key} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-foreground text-sm">{item.label}</p>
                <p className="text-muted-foreground text-xs">{item.desc}</p>
              </div>
              <Switch checked={notifications[item.key]} onCheckedChange={(checked) => setNotifications((prev) => ({ ...prev, [item.key]: checked })) } />
            </div>
          ))}
        </div>
      </Card>

      {/* Security */}
      <Card className="glass-card p-6">
        <h3 className="text-foreground font-semibold text-sm mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-brand" /> {t('dashboard.security')}
        </h3>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-foreground text-sm">{t('settings.twoFactorAuth')}</p>
              <p className="text-muted-foreground text-xs">{t('settings.twoFactorAuthDesc')}</p>
            </div>
            <Button variant="outline" className="border-brand/30 text-brand hover:bg-brand/10 text-xs">{t('settings.enable')}</Button>
          </div>
          <Separator className="bg-border/30" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-foreground text-sm">{t('settings.changePassword')}</p>
              <p className="text-muted-foreground text-xs">{t('settings.changePasswordDesc')}</p>
            </div>
            <Button variant="outline" className="border-border/50 text-muted-foreground hover:text-foreground text-xs">{t('settings.update')}</Button>
          </div>
          <Separator className="bg-border/30" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-foreground text-sm">{t('settings.activeSessions')}</p>
              <p className="text-muted-foreground text-xs">{t('settings.activeSessionsDesc')}</p>
            </div>
            <p className="text-muted-foreground text-xs">{t('settings.oneActiveSession')}</p>
          </div>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card className="glass-card p-6 border-destructive/20">
        <h3 className="text-destructive font-semibold text-sm mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> {t('dashboard.dangerZone')}
        </h3>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-foreground text-sm">{t('settings.resetAllData')}</p>
              <p className="text-muted-foreground text-xs">{t('settings.resetAllDataDesc')}</p>
            </div>
            <Button variant="destructive" size="sm" className="text-xs" onClick={() => toast.error(t('settings.actionDisabled'))}>{t('settings.resetData')}</Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
