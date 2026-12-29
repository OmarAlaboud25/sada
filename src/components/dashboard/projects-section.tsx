// ─── Projects Section ─────────────────────────────────────────────────────

'use client'

import { useState } from 'react'
import { Plus, Pencil, Trash2, CheckCircle2, FolderKanban } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { useT } from '@/lib/i18n'
import type { Project, ModalState } from './types'
import { createItem, updateItem } from './use-dashboard-data'
import { ProjectFormModal } from './crud-modals'

interface ProjectsSectionProps {
  projects: Project[]
  loading?: boolean
  onProjectSaved: () => void
  onDelete: (type: string, id: string, name: string) => void
  sectionLabel: string
}

export function ProjectsSection({
  projects,
  loading,
  onProjectSaved,
  onDelete,
  sectionLabel,
}: ProjectsSectionProps) {
  const { t } = useT()
  const [modal, setModal] = useState<ModalState<Project>>({ open: false, mode: 'add', data: null })

  const handleSave = async (data: Record<string, unknown>) => {
    try {
      if (modal.mode === 'add') {
        await createItem('projects', data)
        toast.success(t('dashboard.projectCreated'))
      } else {
        await updateItem('projects', modal.data!.id, data)
        toast.success(t('dashboard.projectUpdated'))
      }
      onProjectSaved()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('dashboard.failedToSaveProject'))
      return
    }
    setModal({ open: false, mode: 'add', data: null })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-foreground text-xl font-bold font-[family-name:var(--font-heading)]">{sectionLabel}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('dashboard.totalProjects').replace('{n}', String(projects.length))}</p>
        </div>
        <Button onClick={() => setModal({ open: true, mode: 'add', data: null })} className="btn-primary text-white">
          <Plus className="w-4 h-4 me-1" /> {t('dashboard.addProject')}
        </Button>
      </div>

      <Card className="glass-card">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-5 space-y-4">
              <div className="flex gap-4 px-4 pb-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-4 flex-1 rounded" />
                ))}
              </div>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex gap-4 px-4 py-3 rounded-lg">
                  {Array.from({ length: 6 }).map((_, j) => (
                    <Skeleton key={j} className="h-4 flex-1 rounded" />
                  ))}
                </div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="p-8 text-center">
              <FolderKanban className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">{t('dashboard.noProjects')}</p>
              <p className="text-muted-foreground/60 text-xs mt-1">{t('dashboard.noProjectsDesc')}</p>
              <Button variant="outline" className="mt-4 border-brand/30 text-brand hover:bg-brand/10" onClick={() => setModal({ open: true, mode: 'add', data: null })}>
                <Plus className="w-4 h-4 me-1" /> {t('dashboard.addFirstProject')}
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="text-muted-foreground">{t('dashboard.colTitle')}</TableHead>
                  <TableHead className="text-muted-foreground">{t('dashboard.colCategory')}</TableHead>
                  <TableHead className="text-muted-foreground hidden md:table-cell">{t('dashboard.colClient')}</TableHead>
                  <TableHead className="text-muted-foreground hidden sm:table-cell">{t('dashboard.colYear')}</TableHead>
                  <TableHead className="text-muted-foreground">{t('dashboard.colFeatured')}</TableHead>
                  <TableHead className="text-muted-foreground text-end">{t('dashboard.colActions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project, i) => (
                  <TableRow key={project.id} className={`border-border/30 ${i % 2 === 0 ? 'bg-background/20' : 'bg-background/5'}`}>
                    <TableCell className="font-medium text-foreground">{project.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-brand/30 text-brand text-[10px]">{project.category}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground hidden md:table-cell">{project.client || '—'}</TableCell>
                    <TableCell className="text-muted-foreground hidden sm:table-cell">{project.year || '—'}</TableCell>
                    <TableCell>
                      {project.featured ? (
                        <CheckCircle2 className="w-4 h-4 text-brand" />
                      ) : (
                        <span className="text-muted-foreground/30">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-end">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-brand" onClick={() => setModal({ open: true, mode: 'edit', data: project })} aria-label={t('common.edit')}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-destructive" onClick={() => onDelete('project', project.id, project.title)} aria-label={t('common.delete')}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </Card>

      <ProjectFormModal
        key={`${modal.open ? 'open' : 'closed'}:${modal.mode}:${modal.data?.id ?? 'new'}`}
        modal={modal}
        onClose={() => setModal({ open: false, mode: 'add', data: null })}
        onSave={handleSave}
      />
    </div>
  )
}
