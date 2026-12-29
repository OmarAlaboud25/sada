'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, ImagePlus, X } from 'lucide-react'
import { useInlineEdit } from '@/components/inline-edit-context'
import type { InlineMediaEditorProps } from '@/components/inline-edit-context'
import { safeNavigationHref } from '@/lib/safe-link'

export default function InlineMediaEditor({
  value,
  alt,
  fallback,
  entity,
  itemId,
  field,
  className,
}: InlineMediaEditorProps) {
  const admin = useInlineEdit()
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const safeValue = safeNavigationHref(value)

  useEffect(() => {
    if (!preview?.startsWith('blob:')) return
    const objectUrl = preview
    return () => URL.revokeObjectURL(objectUrl)
  }, [preview])

  const selectFile = (file: File) => {
    if (!file.type.startsWith('image/') && !/^video\/(mp4|webm)$/u.test(file.type)) return
    setPreview(URL.createObjectURL(file))
  }

  const save = async () => {
    const file = inputRef.current?.files?.[0]
    if (!file) return
    if (!itemId) {
      setStatus('لا يمكن حفظ الوسائط قبل حفظ العنصر')
      return
    }

    setStatus('جارٍ الرفع...')
    try {
      const form = new FormData()
      form.append('file', file)
      const uploadResponse = await fetch('/api/admin/upload', { method: 'POST', body: form })
      const uploadData = await uploadResponse.json()
      if (!uploadResponse.ok) {
        setStatus(uploadData.error || 'تعذر رفع الوسائط')
        return
      }

      const saveResponse = await fetch(`/api/admin/entities/${entity}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: itemId, [field]: uploadData.url }),
      })
      if (!saveResponse.ok) {
        setStatus('تعذر حفظ الوسائط')
        return
      }

      setPreview(null)
      setStatus('تم الحفظ')
    } catch {
      setStatus('تعذر رفع الوسائط')
    }
  }

  if (!admin) {
    return safeValue ? <img src={safeValue} alt={alt} className={className} loading="lazy" decoding="async" /> : <>{fallback}</>
  }

  return (
    <div className="relative">
      {preview ? (
        <img src={preview} alt={alt} className={className} decoding="async" />
      ) : safeValue ? (
        <img src={safeValue} alt={alt} className={className} loading="lazy" decoding="async" />
      ) : (
        fallback
      )}
      {admin.editing && (
        <div className="absolute bottom-2 end-2 z-30 flex items-center gap-1.5" dir="rtl">
          <input
            ref={inputRef}
            type="file"
            accept="image/*,video/mp4,video/webm"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) selectFile(file)
            }}
          />
          {preview ? (
            <>
              <button type="button" onClick={save} className="flex h-8 items-center gap-1.5 rounded-full bg-brand px-3 text-xs text-white"><Check className="h-3.5 w-3.5" /> حفظ</button>
              <button type="button" onClick={() => { setPreview(null); if (inputRef.current) inputRef.current.value = '' }} className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#07191c] text-white" aria-label="إلغاء"><X className="h-4 w-4" /></button>
            </>
          ) : (
            <button type="button" onClick={() => inputRef.current?.click()} className="flex h-8 w-8 items-center justify-center rounded-full border border-brand/30 bg-[#07191c] text-brand shadow-md" aria-label="استبدال الوسائط"><ImagePlus className="h-4 w-4" /></button>
          )}
        </div>
      )}
      {status && <p className="absolute start-2 top-2 rounded-full bg-black/70 px-2 py-1 text-[10px] text-white">{status}</p>}
    </div>
  )
}
