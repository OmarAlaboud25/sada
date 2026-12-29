// ─── use-dashboard-data Hook ──────────────────────────────────────────────
// Centralizes all data fetching + CRUD operations for the dashboard.
// Supports per-section loading states for progressive skeleton rendering.
// Shows toast notifications on fetch failures instead of silently swallowing errors.

'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { toast } from 'sonner'
import { useT } from '@/lib/i18n'
import { useRouter } from 'next/navigation'
import { buildLocalizedPath } from '@/lib/locale'
import type {
  Stats,
  Project,
  ContactMessage,
  Service,
  TeamMember,
  Client,
  Testimonial,
  BlogPost,
  DeleteDialogState,
} from './types'
import { endpointMap } from './nav-config'

// ─── Fetch Helpers ────────────────────────────────────────────────────────

async function fetchJSON<T>(url: string, onUnauthorized: () => void): Promise<{ data: T | null; error: string | null }> {
  try {
    const res = await fetch(url)
    if (res.ok) {
      const data = await res.json()
      return { data: data as T, error: null }
    }
    // Auth error — don't toast, just redirect
    if (res.status === 401) {
      onUnauthorized()
      return { data: null, error: 'Unauthorized' }
    }
    return { data: null, error: `Server error (${res.status})` }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error'
    return { data: null, error: msg }
  }
}

// ─── CRUD Helpers ─────────────────────────────────────────────────────────

export async function createItem(endpoint: string, data: Record<string, unknown>) {
  const res = await fetch(`/api/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Failed to create')
  }
  return res.json()
}

export async function updateItem(endpoint: string, id: string, data: Record<string, unknown>) {
  const res = await fetch(`/api/${endpoint}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Failed to update')
  }
  return res.json()
}

export async function deleteItem(endpoint: string, id: string) {
  const res = await fetch(`/api/${endpoint}/${id}`, { method: 'DELETE' })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error || 'Failed to delete')
  }
  return res.json()
}

// ─── Per-section fetcher with loading tracking + error reporting ───────────

function useSectionFetcher<T>(url: string, isArray: boolean, label: string) {
  const router = useRouter()
  const { lang } = useT()
  const onUnauthorized = useCallback(() => {
    router.replace(buildLocalizedPath('/', lang, 'auth=required'))
  }, [router, lang])
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const hasToastErrored = useRef(false)

  const fetch = useCallback(async () => {
    setLoading(true)
    const result = await fetchJSON<T>(url, onUnauthorized)
    if (result.error && result.error !== 'Unauthorized') {
      // Only toast once per session to avoid spam on tab focus
      if (!hasToastErrored.current) {
        hasToastErrored.current = true
        toast.error(`Failed to load ${label}`, {
          description: result.error,
          id: `fetch-error-${url}`,
        })
      }
    }
    if (result.data !== null && result.data !== undefined) {
      setData(result.data)
    } else if (isArray) {
      setData([] as unknown as T)
    }
    setLoading(false)
  }, [url, isArray, label, onUnauthorized])

  return { data, loading, fetch }
}

// ─── Hook ─────────────────────────────────────────────────────────────────

export function useDashboardData() {
  const { t } = useT()

  // Per-section data + loading states
  const statsFetcher = useSectionFetcher<Stats>('/api/stats', false, 'stats')
  const projectsFetcher = useSectionFetcher<Project[]>('/api/projects', true, 'projects')
  const messagesFetcher = useSectionFetcher<ContactMessage[]>('/api/contact', true, 'messages')
  const servicesFetcher = useSectionFetcher<Service[]>('/api/services', true, 'services')
  const teamFetcher = useSectionFetcher<TeamMember[]>('/api/team', true, 'team')
  const clientsFetcher = useSectionFetcher<Client[]>('/api/clients', true, 'clients')
  const testimonialsFetcher = useSectionFetcher<Testimonial[]>('/api/testimonials', true, 'testimonials')
  const blogFetcher = useSectionFetcher<BlogPost[]>('/api/blog', true, 'blog')

  // Delete dialog state
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState>({
    open: false,
    type: '',
    id: '',
    name: '',
  })

  // ─── Load All on mount ──────────────────────────────────────────────────

  useEffect(() => {
    Promise.all([
      statsFetcher.fetch(),
      projectsFetcher.fetch(),
      messagesFetcher.fetch(),
      servicesFetcher.fetch(),
      teamFetcher.fetch(),
      clientsFetcher.fetch(),
      testimonialsFetcher.fetch(),
      blogFetcher.fetch(),
    ])
  }, [])

  // ─── Delete Handler ────────────────────────────────────────────────────

  const handleDelete = async () => {
    const { type, id, name } = deleteDialog
    try {
      await deleteItem(endpointMap[type], id)
      toast.success(t('dashboard.deletedSuccessfully').replace('{name}', name))
      // Refresh the relevant list + stats
      const refreshMap: Record<string, () => void> = {
        project: projectsFetcher.fetch,
        message: messagesFetcher.fetch,
        service: servicesFetcher.fetch,
        team: teamFetcher.fetch,
        client: clientsFetcher.fetch,
        testimonial: testimonialsFetcher.fetch,
        blog: blogFetcher.fetch,
      }
      refreshMap[type]?.()
      if (type === 'project' || type === 'client' || type === 'message' || type === 'blog') statsFetcher.fetch()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('dashboard.failedToDelete'))
    }
    setDeleteDialog({ open: false, type: '', id: '', name: '' })
  }

  return {
    // Per-section loading states
    loadingStats: statsFetcher.loading,
    loadingProjects: projectsFetcher.loading,
    loadingMessages: messagesFetcher.loading,
    loadingServices: servicesFetcher.loading,
    loadingTeam: teamFetcher.loading,
    loadingClients: clientsFetcher.loading,
    loadingTestimonials: testimonialsFetcher.loading,
    loadingBlogPosts: blogFetcher.loading,
    // Data
    stats: statsFetcher.data as Stats | null,
    projects: projectsFetcher.data ?? [],
    messages: messagesFetcher.data ?? [],
    services: servicesFetcher.data ?? [],
    team: teamFetcher.data ?? [],
    clients: clientsFetcher.data ?? [],
    testimonials: testimonialsFetcher.data ?? [],
    blogPosts: blogFetcher.data ?? [],
    // Delete dialog
    deleteDialog, setDeleteDialog, handleDelete,
    // Individual refreshers
    fetchStats: statsFetcher.fetch,
    fetchProjects: projectsFetcher.fetch,
    fetchMessages: messagesFetcher.fetch,
    fetchServices: servicesFetcher.fetch,
    fetchTeam: teamFetcher.fetch,
    fetchClients: clientsFetcher.fetch,
    fetchTestimonials: testimonialsFetcher.fetch,
    fetchBlogPosts: blogFetcher.fetch,
  }
}
