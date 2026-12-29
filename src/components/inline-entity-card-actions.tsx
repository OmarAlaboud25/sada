'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useInlineEdit } from '@/components/inline-edit-context'
import type { InlineEntityCardActionsProps, InlineEntityType } from '@/components/inline-edit-context'

export default function InlineEntityCardActions({
  entity,
  item,
  className,
  addLabel,
}: InlineEntityCardActionsProps) {
  const admin = useInlineEdit()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Record<string, unknown>>(item ? { ...item } : defaultDraft(entity))
  const [status, setStatus] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (!admin) return null
  if (!admin.editing) return null

  const save = async () => {
    setStatus('')
    const isUpdate = typeof draft.id === 'string'
    const response = await fetch(`/api/admin/entities/${entity}`, {
      method: isUpdate ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    })
    if (!response.ok) {
      setStatus('تعذر الحفظ')
      return
    }
    setOpen(false)
    router.refresh()
  }

  const remove = async () => {
    if (typeof draft.id !== 'string') return
    const response = await fetch(`/api/admin/entities/${entity}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: draft.id }),
    })
    if (response.ok) router.refresh()
  }

  if (open) {
    return (
      <div className={`z-30 rounded-xl border border-brand/30 bg-[#07191c]/98 p-3 shadow-2xl backdrop-blur-xl ${className || ''}`} dir="rtl">
        <div className="grid max-h-72 gap-2 overflow-y-auto">
          {fieldsFor(entity).map((field) => (
            <label key={field.key} className="grid gap-1 text-xs text-white/70">
              {field.label}
              {field.multiline ? (
                <textarea
                  value={String(draft[field.key] ?? '')}
                  onChange={(event) => setDraft((current) => ({ ...current, [field.key]: event.target.value }))}
                  rows={3}
                  className="rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white outline-none focus:border-brand/40"
                />
              ) : (
                <input
                  value={String(draft[field.key] ?? '')}
                  onChange={(event) => setDraft((current) => ({ ...current, [field.key]: event.target.value }))}
                  className="h-9 rounded-lg border border-white/10 bg-black/20 px-3 text-sm text-white outline-none focus:border-brand/40"
                />
              )}
            </label>
          ))}
        </div>
        {status && <p className="mt-2 text-xs text-red-300">{status}</p>}
        <div className="mt-3 flex items-center justify-end gap-2">
          <button type="button" onClick={() => setOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/70" aria-label="إلغاء"><X className="h-4 w-4" /></button>
          <button type="button" onClick={save} className="flex h-8 items-center gap-1.5 rounded-full bg-brand px-3 text-xs font-medium text-white"><Check className="h-3.5 w-3.5" /> حفظ</button>
        </div>
      </div>
    )
  }

  return (
    <div className={`flex items-center gap-1.5 ${className || ''}`} dir="rtl">
      {item ? (
        <>
          {confirmDelete ? (
            <div className="flex items-center gap-1 rounded-full border border-red-400/30 bg-[#07191c] p-1 shadow-md">
              <button type="button" onClick={remove} className="h-7 rounded-full bg-red-500 px-2 text-[11px] text-white">حذف</button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="flex h-7 w-7 items-center justify-center rounded-full text-white/70" aria-label="إلغاء الحذف"><X className="h-3.5 w-3.5" /></button>
            </div>
          ) : (
            <>
              <button type="button" onClick={() => { setDraft({ ...item }); setOpen(true) }} className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-brand/30 bg-[#07191c] text-brand shadow-md" aria-label="تعديل العنصر"><Pencil className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => setConfirmDelete(true)} className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-400/30 bg-[#07191c] text-red-300 shadow-md" aria-label="حذف العنصر"><Trash2 className="h-3.5 w-3.5" /></button>
            </>
          )}
        </>
      ) : (
        <button type="button" onClick={() => { setDraft(defaultDraft(entity)); setOpen(true) }} className="inline-flex h-9 items-center gap-2 rounded-full border border-brand/30 bg-[#07191c] px-3 text-sm font-medium text-brand shadow-md"><Plus className="h-4 w-4" /> {addLabel || 'إضافة عنصر'}</button>
      )}
    </div>
  )
}

function defaultDraft(entity: InlineEntityType) {
  if (entity === 'project') return { title: '', slug: '', description: '', category: '', thumbnail: '', previewUrl: '', published: true }
  if (entity === 'client') return { name: '', logo: '', website: '', workDescription: '', caseStudyLink: '', featured: false }
  if (entity === 'testimonial') return { name: '', role: '', company: '', content: '', rating: 5, image: '', featured: true }
  if (entity === 'team') return { name: '', role: '', bio: '', image: '', published: true }
  return { title: '', slug: '', description: '', icon: 'Diamond', process: '', benefits: '', published: true }
}

function fieldsFor(entity: InlineEntityType) {
  if (entity === 'project') return [
    { key: 'title', label: 'عنوان المشروع' },
    { key: 'slug', label: 'Slug' },
    { key: 'category', label: 'التصنيف' },
    { key: 'description', label: 'الوصف', multiline: true },
    { key: 'thumbnail', label: 'رابط الصورة' },
    { key: 'previewUrl', label: 'رابط المعاينة' },
  ]
  if (entity === 'client') return [
    { key: 'name', label: 'اسم العميل' },
    { key: 'logo', label: 'رابط الشعار' },
    { key: 'website', label: 'الموقع' },
  ]
  if (entity === 'testimonial') return [
    { key: 'name', label: 'الاسم' },
    { key: 'role', label: 'الصفة' },
    { key: 'company', label: 'الشركة' },
    { key: 'content', label: 'الرأي', multiline: true },
  ]
  if (entity === 'team') return [
    { key: 'name', label: 'الاسم' },
    { key: 'role', label: 'الدور الوظيفي' },
    { key: 'bio', label: 'نبذة', multiline: true },
    { key: 'image', label: 'رابط الصورة' },
  ]
  return [
    { key: 'title', label: 'عنوان الخدمة' },
    { key: 'slug', label: 'Slug' },
    { key: 'description', label: 'الوصف', multiline: true },
    { key: 'icon', label: 'اسم الأيقونة' },
  ]
}
