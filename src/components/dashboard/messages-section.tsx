// ─── Messages Section ────────────────────────────────────────────────────

'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import {
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Trash2,
  CheckCircle2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useT } from '@/lib/i18n'
import { updateItem } from './use-dashboard-data'
import type { ContactMessage, Stats } from './types'

interface MessagesSectionProps {
  messages: ContactMessage[]
  stats: Stats | null
  sectionLabel: string
  loading?: boolean
  onRefresh: () => void
  onRefreshStats: () => void
  onDelete: (type: string, id: string, name: string) => void
}

export function MessagesSection({
  messages,
  stats,
  sectionLabel,
  loading,
  onRefresh,
  onRefreshStats,
  onDelete,
}: MessagesSectionProps) {
  const { t } = useT()
  const [expandedMessages, setExpandedMessages] = useState<Set<string>>(new Set())

  const toggleExpanded = (id: string) => {
    const next = new Set(expandedMessages)
    if (next.has(id)) next.delete(id); else next.add(id)
    setExpandedMessages(next)
  }

  const markRead = async (msg: ContactMessage) => {
    try {
      await updateItem('contact', msg.id, { read: !msg.read })
      onRefresh()
      onRefreshStats()
      toast.success(msg.read ? t('dashboard.markedUnread') : t('dashboard.markedRead'))
    } catch {
      toast.error(t('dashboard.failedToMarkRead'))
    }
  }

  const markAllRead = async () => {
    try {
      await Promise.all(messages.filter(m => !m.read).map(m => updateItem('contact', m.id, { read: true })))
      onRefresh()
      onRefreshStats()
      toast.success(t('dashboard.allMarkedRead'))
    } catch {
      toast.error(t('dashboard.failedToMarkRead'))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-foreground text-xl font-bold font-[family-name:var(--font-heading)]">{sectionLabel}</h2>
          <p className="text-muted-foreground text-sm mt-1">{t('dashboard.totalMessages').replace('{n}', String(messages.length))}{stats ? ` · ${stats.unreadMessages} ${t('dashboard.unread')}` : ''}</p>
        </div>
        <Button variant="outline" className="border-brand/30 text-brand hover:bg-brand/10" onClick={markAllRead}>
          <CheckCircle2 className="w-4 h-4 me-1" /> {t('dashboard.markAllRead')}
        </Button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass-card rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <Skeleton className="h-2.5 w-2.5 rounded-full mt-1.5 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-3.5 w-24 rounded" />
                      <Skeleton className="h-3 w-32 rounded" />
                    </div>
                    <Skeleton className="h-3 w-full max-w-[300px] rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <Card className="glass-card p-8 text-center">
            <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">{t('dashboard.noMessages')}</p>
            <p className="text-muted-foreground/60 text-xs mt-1">{t('dashboard.noMessagesDesc')}</p>
          </Card>
        ) : (
          messages.map((msg) => {
            const isExpanded = expandedMessages.has(msg.id)
            return (
              <motion.div
                key={msg.id}
                layout
                className={`glass-card rounded-xl p-4 cursor-pointer ${!msg.read ? 'border-brand/30 bg-brand/5' : ''}`}
                onClick={() => {
                  toggleExpanded(msg.id)
                  if (!msg.read) {
                    updateItem('contact', msg.id, { read: true }).then(() => { onRefresh(); onRefreshStats() }).catch(() => {})
                  }
                }}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${msg.read ? 'bg-muted-foreground/20' : 'bg-brand'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-foreground font-medium text-sm">{msg.name}</p>
                      <span className="text-muted-foreground text-xs">{msg.email}</span>
                      {msg.company && <Badge variant="outline" className="text-[10px] border-border/50">{msg.company}</Badge>}
                      <span className="text-muted-foreground/60 text-[10px] ms-auto">{new Date(msg.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className={`text-muted-foreground text-xs mt-1 ${!isExpanded ? 'truncate' : ''}`}>
                      {msg.message}
                    </p>
                    {msg.service && isExpanded && (
                      <p className="text-brand text-xs mt-2">{t('dashboard.serviceLabel')}: {msg.service}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-foreground" aria-label={isExpanded ? 'Collapse' : 'Expand'} onClick={() => toggleExpanded(msg.id)}>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </Button>
                    <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-brand" aria-label={msg.read ? 'Mark as unread' : 'Mark as read'} onClick={() => markRead(msg)}>
                      {msg.read ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </Button>
                    <Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground hover:text-destructive" onClick={() => onDelete('message', msg.id, msg.name)} aria-label={t('common.delete')}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            )
          })
        )}
      </div>
    </div>
  )
}
