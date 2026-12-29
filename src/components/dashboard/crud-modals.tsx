// ─── CRUD Form Modals ────────────────────────────────────────────────────
// All form modals for CRUD operations (Project, Service, Team, Client, Testimonial, Blog)

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useT } from '@/lib/i18n'
import type {
  ModalState,
  Project,
  Service,
  TeamMember,
  Client,
  Testimonial,
  BlogPost,
  BlogFormState,
} from './types'

// ═══════════════════════════════════════════════════════════════════════════
// Project Form Modal
// ═══════════════════════════════════════════════════════════════════════════

export function ProjectFormModal({
  modal,
  onClose,
  onSave,
}: {
  modal: ModalState<Project>
  onClose: () => void
  onSave: (data: Record<string, unknown>) => void
}) {
  const { t } = useT()
  const getInitial = () => modal.data
    ? {
        title: modal.data.title || '',
        slug: modal.data.slug || '',
        description: modal.data.description || '',
        category: modal.data.category || 'Branding',
        client: modal.data.client || '',
        year: modal.data.year || '',
        previewUrl: modal.data.previewUrl || '',
        featured: modal.data.featured || false,
        published: modal.data.published ?? true,
      }
    : { title: '', slug: '', description: '', category: 'Branding', client: '', year: '', previewUrl: '', featured: false, published: true }

  const [form, setForm] = useState(getInitial)
  const generateSlug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

  return (
    <Dialog open={modal.open} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent key={modal.data?.id ?? 'new-project'} className="glass-strong border-border/50 max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-foreground">{modal.mode === 'add' ? t('dashboard.addProject') : t('dashboard.editProject')}</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {modal.mode === 'add' ? t('dashboard.createProjectDesc') : t('dashboard.updateProjectDesc')}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formTitle')} *</Label>
            <Input value={form.title} onChange={(e) => { setForm({ ...form, title: e.target.value, slug: generateSlug(e.target.value) }) }} className="bg-background/50 border-border/50" placeholder={t('dashboard.projectTitlePlaceholder')} />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formSlug')} *</Label>
            <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="bg-background/50 border-border/50" placeholder="project-slug" />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formDescription')} *</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-background/50 border-border/50" placeholder={t('dashboard.briefDescPlaceholder')} rows={3} />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formCategory')} *</Label>
            <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
              <SelectTrigger className="bg-background/50 border-border/50"><SelectValue /></SelectTrigger>
              <SelectContent>
                {['Branding', 'UI/UX', 'Marketing', 'Development', 'Content'].map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground text-xs">{t('dashboard.formClient')}</Label>
              <Input value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} className="bg-background/50 border-border/50" placeholder={t('dashboard.clientNamePlaceholder')} />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground text-xs">{t('dashboard.formYear')}</Label>
              <Input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className="bg-background/50 border-border/50" placeholder="2024" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formLiveUrl')}</Label>
            <Input value={form.previewUrl} onChange={(e) => setForm({ ...form, previewUrl: e.target.value })} className="bg-background/50 border-border/50" placeholder="https://..." dir="ltr" />
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Switch checked={form.featured} onCheckedChange={(c) => setForm({ ...form, featured: c })} />
              <Label className="text-foreground text-xs">{t('dashboard.formFeatured')}</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.published} onCheckedChange={(c) => setForm({ ...form, published: c })} />
              <Label className="text-foreground text-xs">{t('dashboard.formPublished')}</Label>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-border/50 text-muted-foreground">{t('common.cancel')}</Button>
          <Button onClick={() => onSave(form)} disabled={!form.title || !form.slug || !form.description} className="btn-primary text-white">
            {modal.mode === 'add' ? t('common.create') : t('common.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// Service Form Modal
// ═══════════════════════════════════════════════════════════════════════════

export function ServiceFormModal({
  modal,
  onClose,
  onSave,
}: {
  modal: ModalState<Service>
  onClose: () => void
  onSave: (data: Record<string, unknown>) => void
}) {
  const { t } = useT()
  const getInitial = () => modal.data
    ? { title: modal.data.title || '', slug: modal.data.slug || '', description: modal.data.description || '', icon: modal.data.icon || 'Briefcase', published: modal.data.published ?? true }
    : { title: '', slug: '', description: '', icon: 'Briefcase', published: true }

  const [form, setForm] = useState(getInitial)

  return (
    <Dialog open={modal.open} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent key={modal.data?.id ?? 'new-service'} className="glass-strong border-border/50 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-foreground">{modal.mode === 'add' ? t('dashboard.addService') : t('dashboard.editService')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formTitle')} *</Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') })} className="bg-background/50 border-border/50" />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formSlug')} *</Label>
            <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="bg-background/50 border-border/50" />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formDescription')} *</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-background/50 border-border/50" rows={3} />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formIcon')}</Label>
            <Select value={form.icon} onValueChange={(v) => setForm({ ...form, icon: v })}>
              <SelectTrigger className="bg-background/50 border-border/50"><SelectValue /></SelectTrigger>
              <SelectContent>
                {['Diamond', 'Palette', 'Code2', 'TrendingUp', 'Film', 'BarChart3', 'Briefcase', 'Globe'].map((i) => (
                  <SelectItem key={i} value={i}>{i}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={form.published} onCheckedChange={(c) => setForm({ ...form, published: c })} />
            <Label className="text-foreground text-xs">{t('dashboard.formPublished')}</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-border/50 text-muted-foreground">{t('common.cancel')}</Button>
          <Button onClick={() => onSave(form)} disabled={!form.title || !form.slug || !form.description} className="btn-primary text-white">
            {modal.mode === 'add' ? t('common.create') : t('common.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// Team Form Modal
// ═══════════════════════════════════════════════════════════════════════════

export function TeamFormModal({
  modal,
  onClose,
  onSave,
}: {
  modal: ModalState<TeamMember>
  onClose: () => void
  onSave: (data: Record<string, unknown>) => void
}) {
  const { t } = useT()
  const getInitial = () => modal.data
    ? { name: modal.data.name || '', role: modal.data.role || '', bio: modal.data.bio || '', image: modal.data.image || '', published: modal.data.published ?? true }
    : { name: '', role: '', bio: '', image: '', published: true }

  const [form, setForm] = useState(getInitial)

  return (
    <Dialog open={modal.open} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent key={modal.data?.id ?? 'new-team'} className="glass-strong border-border/50 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-foreground">{modal.mode === 'add' ? t('dashboard.addTeamMember') : t('dashboard.editTeamMember')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formName')} *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background/50 border-border/50" />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formRole')} *</Label>
            <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="bg-background/50 border-border/50" />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formBio')}</Label>
            <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="bg-background/50 border-border/50" rows={3} />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formImageUrl')}</Label>
            <Input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="bg-background/50 border-border/50" placeholder="https://..." />
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={form.published} onCheckedChange={(c) => setForm({ ...form, published: c })} />
            <Label className="text-foreground text-xs">{t('dashboard.formPublished')}</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-border/50 text-muted-foreground">{t('common.cancel')}</Button>
          <Button onClick={() => onSave(form)} disabled={!form.name || !form.role} className="btn-primary text-white">
            {modal.mode === 'add' ? t('common.create') : t('common.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// Client Form Modal
// ═══════════════════════════════════════════════════════════════════════════

export function ClientFormModal({
  modal,
  onClose,
  onSave,
}: {
  modal: ModalState<Client>
  onClose: () => void
  onSave: (data: Record<string, unknown>) => void
}) {
  const { t } = useT()
  const getInitial = () => modal.data
    ? { name: modal.data.name || '', logo: modal.data.logo || '', website: modal.data.website || '', caseStudyLink: modal.data.caseStudyLink || '', workDescription: modal.data.workDescription || '', featured: modal.data.featured || false }
    : { name: '', logo: '', website: '', caseStudyLink: '', workDescription: '', featured: false }

  const [form, setForm] = useState(getInitial)

  return (
    <Dialog open={modal.open} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent key={modal.data?.id ?? 'new-client'} className="glass-strong border-border/50 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-foreground">{modal.mode === 'add' ? t('dashboard.addClient') : t('dashboard.editClient')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formName')} *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background/50 border-border/50" />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formLogoUrl')}</Label>
            <Input value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} className="bg-background/50 border-border/50" placeholder="https://..." />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formWebsite')}</Label>
            <Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="bg-background/50 border-border/50" placeholder="https://..." />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formCaseStudyLink')}</Label>
            <Input value={form.caseStudyLink} onChange={(e) => setForm({ ...form, caseStudyLink: e.target.value })} className="bg-background/50 border-border/50" placeholder="https://..." dir="ltr" />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formWorkDescription')}</Label>
            <Textarea value={form.workDescription} onChange={(e) => setForm({ ...form, workDescription: e.target.value })} className="bg-background/50 border-border/50" rows={3} />
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={form.featured} onCheckedChange={(c) => setForm({ ...form, featured: c })} />
            <Label className="text-foreground text-xs">{t('dashboard.formFeatured')}</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-border/50 text-muted-foreground">{t('common.cancel')}</Button>
          <Button onClick={() => onSave(form)} disabled={!form.name} className="btn-primary text-white">
            {modal.mode === 'add' ? t('common.create') : t('common.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// Testimonial Form Modal
// ═══════════════════════════════════════════════════════════════════════════

export function TestimonialFormModal({
  modal,
  onClose,
  onSave,
}: {
  modal: ModalState<Testimonial>
  onClose: () => void
  onSave: (data: Record<string, unknown>) => void
}) {
  const { t } = useT()
  const getInitial = () => modal.data
    ? { name: modal.data.name || '', role: modal.data.role || '', company: modal.data.company || '', content: modal.data.content || '', rating: modal.data.rating || 5, featured: modal.data.featured || false }
    : { name: '', role: '', company: '', content: '', rating: 5, featured: false }

  const [form, setForm] = useState(getInitial)

  return (
    <Dialog open={modal.open} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent key={modal.data?.id ?? 'new-testimonial'} className="glass-strong border-border/50 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-foreground">{modal.mode === 'add' ? t('dashboard.addTestimonial') : t('dashboard.editTestimonial')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground text-xs">{t('dashboard.formName')} *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background/50 border-border/50" />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground text-xs">{t('dashboard.formRole')} *</Label>
              <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="bg-background/50 border-border/50" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formCompany')} *</Label>
            <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="bg-background/50 border-border/50" />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formContent')} *</Label>
            <Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="bg-background/50 border-border/50" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground text-xs">{t('dashboard.formRating')}</Label>
              <Select value={String(form.rating)} onValueChange={(v) => setForm({ ...form, rating: Number(v) })}>
                <SelectTrigger className="bg-background/50 border-border/50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((r) => (
                    <SelectItem key={r} value={String(r)}>{r} {t('dashboard.stars').replace('{n}', String(r))}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2 pt-6">
              <Switch checked={form.featured} onCheckedChange={(c) => setForm({ ...form, featured: c })} />
              <Label className="text-foreground text-xs">{t('dashboard.formFeatured')}</Label>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-border/50 text-muted-foreground">{t('common.cancel')}</Button>
          <Button onClick={() => onSave(form)} disabled={!form.name || !form.role || !form.company || !form.content} className="btn-primary text-white">
            {modal.mode === 'add' ? t('common.create') : t('common.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// Blog Form Modal
// ═══════════════════════════════════════════════════════════════════════════

export function BlogFormModal({
  modal,
  onClose,
  onSave,
}: {
  modal: ModalState<BlogPost>
  onClose: () => void
  onSave: (data: BlogFormState) => void
}) {
  const { t } = useT()
  const getInitial = (): BlogFormState => modal.data
    ? { title: modal.data.title || '', slug: modal.data.slug || '', excerpt: modal.data.excerpt || '', content: modal.data.content || '', category: modal.data.category || 'Strategy', published: modal.data.published ?? true, authorName: modal.data.authorName || '' }
    : { title: '', slug: '', excerpt: '', content: '', category: 'Strategy', published: true, authorName: '' }

  const [form, setForm] = useState<BlogFormState>(getInitial)

  return (
    <Dialog open={modal.open} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent key={modal.data?.id ?? 'new-blog'} className="glass-strong border-border/50 max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-foreground">{modal.mode === 'add' ? t('dashboard.addBlogPost') : t('dashboard.editBlogPost')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formTitle')} *</Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') })} className="bg-background/50 border-border/50" />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formSlug')} *</Label>
            <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="bg-background/50 border-border/50" />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formExcerpt')}</Label>
            <Textarea value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className="bg-background/50 border-border/50" rows={2} />
          </div>
          <div className="space-y-2">
            <Label className="text-foreground text-xs">{t('dashboard.formContent')}</Label>
            <Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="bg-background/50 border-border/50" rows={6} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground text-xs">{t('dashboard.formCategory')}</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger className="bg-background/50 border-border/50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['Strategy', 'Design', 'Development', 'Marketing', 'Insights'].map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground text-xs">{t('dashboard.formAuthor')}</Label>
              <Input value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} className="bg-background/50 border-border/50" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={form.published} onCheckedChange={(c) => setForm({ ...form, published: c })} />
            <Label className="text-foreground text-xs">{t('dashboard.formPublished')}</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-border/50 text-muted-foreground">{t('common.cancel')}</Button>
          <Button onClick={() => onSave(form)} disabled={!form.title || !form.slug} className="btn-primary text-white">
            {modal.mode === 'add' ? t('common.create') : t('common.saveChanges')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
