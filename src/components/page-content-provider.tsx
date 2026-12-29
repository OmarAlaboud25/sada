'use client'

import type { ReactNode } from 'react'
import { PageContentContext } from '@/components/inline-edit-context'

export default function PageContentProvider({
  content,
  children,
}: {
  content: Record<string, string>
  children: ReactNode
}) {
  return <PageContentContext.Provider value={content}>{children}</PageContentContext.Provider>
}
