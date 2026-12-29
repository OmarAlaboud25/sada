'use client'

import type { ReactNode } from 'react'
import AdminInlineProvider from '@/components/admin-inline-provider'

export default function AdminInlineGate({
  children,
  initialContent,
}: {
  children: ReactNode
  initialContent: Record<string, string>
}) {
  return <AdminInlineProvider initialContent={initialContent}>{children}</AdminInlineProvider>
}
