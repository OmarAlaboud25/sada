'use client'

import type { ReactNode } from 'react'
import { useInlineEdit, usePageContent } from '@/components/inline-edit-context'

export default function EditableText({
  contentKey,
  fallback,
  children,
  as = 'span',
  className,
  multiline = false,
  controlOnly = false,
}: {
  contentKey: string
  fallback: ReactNode
  children?: ReactNode
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3'
  className?: string
  multiline?: boolean
  controlOnly?: boolean
}) {
  const admin = useInlineEdit()
  const pageContent = usePageContent()

  if (!admin) {
    if (controlOnly) return null
    const savedValue = pageContent[contentKey]
    const content = savedValue && savedValue.length > 0 ? savedValue : children ?? fallback
    if (!className) return <>{content}</>
    const Tag = as
    return <Tag className={className}>{content}</Tag>
  }

  const TextEditor = admin.TextEditor

  return (
    <TextEditor
      contentKey={contentKey}
      fallback={typeof fallback === 'string' ? fallback : ''}
      as={as}
      className={className}
      multiline={multiline}
      controlOnly={controlOnly}
      visitorFallback={children ?? fallback}
    />
  )
}
