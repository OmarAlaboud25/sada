'use client'

import { useInlineEdit } from '@/components/inline-edit-context'
import type { InlineEntityType } from '@/components/inline-edit-context'

export type { InlineEntityType } from '@/components/inline-edit-context'

export default function InlineCardActions(props: {
  entity: InlineEntityType
  item?: Record<string, unknown>
  className?: string
  addLabel?: string
}) {
  const admin = useInlineEdit()
  if (!admin) return null
  const EntityCardActions = admin.EntityCardActions
  return <EntityCardActions {...props} />
}
