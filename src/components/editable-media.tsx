'use client'

import type { ReactNode } from 'react'
import { useInlineEdit, type InlineMediaEntityType } from '@/components/inline-edit-context'
import { safeNavigationHref } from '@/lib/safe-link'

export default function EditableMedia({
  value,
  alt,
  fallback,
  entity,
  itemId,
  field,
  className,
}: {
  value?: string | null
  alt: string
  fallback: ReactNode
  entity: InlineMediaEntityType
  itemId?: string
  field: 'thumbnail' | 'logo' | 'image'
  className?: string
}) {
  const admin = useInlineEdit()
  const safeValue = safeNavigationHref(value)
  if (!admin) {
    return safeValue ? <img src={safeValue} alt={alt} className={className} loading="lazy" decoding="async" /> : <>{fallback}</>
  }

  const MediaEditor = admin.MediaEditor

  return (
    <MediaEditor
      value={safeValue}
      alt={alt}
      fallback={fallback}
      entity={entity}
      itemId={itemId}
      field={field}
      className={className}
    />
  )
}
