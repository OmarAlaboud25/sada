'use client'

import { useState } from 'react'
import { Check, Pencil, X } from 'lucide-react'
import { useInlineEdit } from '@/components/inline-edit-context'
import type { InlineTextEditorProps } from '@/components/inline-edit-context'

export default function InlineTextEditor({
  contentKey,
  fallback,
  visitorFallback,
  as: Tag,
  className,
  multiline,
  controlOnly = false,
}: InlineTextEditorProps) {
  const admin = useInlineEdit()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(fallback)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  if (!admin) return controlOnly ? null : <Tag className={className}>{visitorFallback}</Tag>

  const value = admin.text(contentKey, fallback)

  if (!admin.editing) return controlOnly ? null : <Tag className={className}>{value}</Tag>

  if (editing) {
    return (
      <span
        className={`${controlOnly ? className || '' : 'relative'} inline-flex max-w-full items-center gap-1.5`}
        onClick={(event) => event.stopPropagation()}
      >
        {multiline ? (
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="min-h-24 min-w-64 resize-y rounded-lg border border-brand/40 bg-background/95 px-3 py-2 text-inherit shadow-lg outline-none"
          />
        ) : (
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="min-w-48 rounded-lg border border-brand/40 bg-background/95 px-2 py-1 text-inherit shadow-lg outline-none"
          />
        )}
        <button
          type="button"
          aria-label="حفظ"
          onClick={async (event) => {
            event.preventDefault()
            event.stopPropagation()
            setSaving(true)
            setError('')
            const saved = await admin.saveText(contentKey, draft)
            setSaving(false)
            if (saved) {
              setEditing(false)
            } else {
              setError('تعذر الحفظ')
            }
          }}
          disabled={saving}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-white disabled:opacity-60"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="إلغاء"
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            setDraft(value)
            setError('')
            setEditing(false)
          }}
          disabled={saving}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-background text-muted-foreground"
        >
          <X className="h-4 w-4" />
        </button>
        {error && <span className="absolute top-full start-0 mt-1 text-xs text-red-300">{error}</span>}
      </span>
    )
  }

  return (
    <Tag className={controlOnly ? className : `relative ${className || ''}`}>
      {!controlOnly && value}
      <button
        type="button"
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          setDraft(value)
          setEditing(true)
        }}
        aria-label={`تعديل ${contentKey}`}
        className={`${controlOnly ? 'relative' : 'absolute -top-8 end-0'} z-[55] inline-flex h-7 w-7 items-center justify-center rounded-full border border-brand/30 bg-[#07191c] text-brand shadow-md`}
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
    </Tag>
  )
}
