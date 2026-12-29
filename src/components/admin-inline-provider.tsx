'use client'

import { type ReactNode, useCallback, useMemo, useState } from 'react'
import { SessionProvider, signOut } from 'next-auth/react'
import { LogOut, PencilLine } from 'lucide-react'
import { InlineEditContext, type InlineEditContextValue } from '@/components/inline-edit-context'
import InlineTextEditor from '@/components/inline-text-editor'
import InlineMediaEditor from '@/components/inline-media-editor'
import InlineEntityCardActions from '@/components/inline-entity-card-actions'

export default function AdminInlineProvider({
  children,
  initialContent,
}: {
  children: ReactNode
  initialContent: Record<string, string>
}) {
  return (
    <SessionProvider>
      <AdminInlineManager initialContent={initialContent}>{children}</AdminInlineManager>
    </SessionProvider>
  )
}

function AdminInlineManager({
  children,
  initialContent,
}: {
  children: ReactNode
  initialContent: Record<string, string>
}) {
  const [editing, setEditing] = useState(false)
  const [content, setContent] = useState<Record<string, string>>(initialContent)

  const text = useCallback(
    (key: string, fallback: string) => content[key] && content[key].length > 0
      ? content[key]
      : fallback,
    [content]
  )

  const saveText = useCallback(async (key: string, value: string) => {
    try {
      const response = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value }),
      })
      if (!response.ok) return false
      setContent((current) => ({ ...current, [key]: value }))
      return true
    } catch {
      return false
    }
  }, [])

  const value = useMemo<InlineEditContextValue>(
    () => ({
      editing,
      setEditing,
      content,
      text,
      saveText,
      TextEditor: InlineTextEditor,
      MediaEditor: InlineMediaEditor,
      EntityCardActions: InlineEntityCardActions,
    }),
    [editing, content, text, saveText]
  )

  return (
    <InlineEditContext.Provider value={value}>
      {children}
      <div className="fixed bottom-5 left-1/2 z-[80] -translate-x-1/2" dir="rtl">
        <div className="flex items-center gap-2 rounded-full border border-brand/25 bg-[#04171a]/95 p-2 shadow-[0_12px_35px_rgba(0,0,0,.35)] backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setEditing((current) => !current)}
            className="flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium text-white"
            style={{ background: editing ? '#066070' : 'rgba(255,255,255,.06)' }}
          >
            <PencilLine className="h-4 w-4" />
            {editing ? 'إنهاء التحرير' : 'وضع التحرير'}
          </button>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex h-10 w-10 items-center justify-center rounded-full text-white/70 hover:text-white"
            aria-label="تسجيل الخروج"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </InlineEditContext.Provider>
  )
}
