'use client'

import type { ReactNode } from 'react'
import { useInlineEdit, usePageContent } from '@/components/inline-edit-context'

export default function EditableAction({
  contentKey,
  fallback,
  className,
  children,
}: {
  contentKey: string
  fallback: string
  className?: string
  children: (label: string) => ReactNode
}) {
  const admin = useInlineEdit()
  const pageContent = usePageContent()
  const savedValue = pageContent[contentKey]
  const label = admin
    ? admin.text(contentKey, fallback)
    : savedValue && savedValue.length > 0
      ? savedValue
      : fallback

  if (!admin) return <>{children(label)}</>

  const TextEditor = admin.TextEditor

  return (
    <span className={`relative inline-flex ${className || ''}`}>
      {children(label)}
      {admin.editing && (
        <TextEditor
          contentKey={contentKey}
          fallback={fallback}
          visitorFallback={label}
          as="span"
          controlOnly
          className="absolute -top-8 end-0 z-[55]"
        />
      )}
    </span>
  )
}
