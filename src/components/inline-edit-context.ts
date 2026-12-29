'use client'

import { createContext, useContext, type ComponentType, type ReactNode } from 'react'

export type InlineEntityType = 'service' | 'project' | 'client' | 'testimonial' | 'team'
export type InlineMediaEntityType = 'project' | 'client' | 'testimonial' | 'team'

export interface InlineTextEditorProps {
  contentKey: string
  fallback: string
  visitorFallback: ReactNode
  as: 'span' | 'p' | 'h1' | 'h2' | 'h3'
  className?: string
  multiline?: boolean
  controlOnly?: boolean
}

export interface InlineMediaEditorProps {
  value?: string | null
  alt: string
  fallback: ReactNode
  entity: InlineMediaEntityType
  itemId?: string
  field: 'thumbnail' | 'logo' | 'image'
  className?: string
}

export interface InlineEntityCardActionsProps {
  entity: InlineEntityType
  item?: Record<string, unknown>
  className?: string
  addLabel?: string
}

export interface InlineEditContextValue {
  editing: boolean
  setEditing: (value: boolean) => void
  content: Record<string, string>
  text: (key: string, fallback: string) => string
  saveText: (key: string, value: string) => Promise<boolean>
  TextEditor: ComponentType<InlineTextEditorProps>
  MediaEditor: ComponentType<InlineMediaEditorProps>
  EntityCardActions: ComponentType<InlineEntityCardActionsProps>
}

export const InlineEditContext = createContext<InlineEditContextValue | null>(null)

export function useInlineEdit() {
  return useContext(InlineEditContext)
}

export const PageContentContext = createContext<Record<string, string>>({})

export function usePageContent() {
  return useContext(PageContentContext)
}
