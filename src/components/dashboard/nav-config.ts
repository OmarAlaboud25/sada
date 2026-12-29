// ─── Dashboard Navigation Config ──────────────────────────────────────────

import {
  LayoutDashboard,
  FolderKanban,
  MessageSquare,
  Briefcase,
  Users,
  Building2,
  Star,
  BookOpen,
  Settings,
} from 'lucide-react'
import type { NavSection } from './types'

export const navSections: NavSection[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'clients', label: 'Clients', icon: Building2 },
  { id: 'testimonials', label: 'Testimonials', icon: Star },
  { id: 'blog', label: 'Blog', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
]

/** Map entity types to their API endpoint names */
export const endpointMap: Record<string, string> = {
  project: 'projects',
  message: 'contact',
  service: 'services',
  team: 'team',
  client: 'clients',
  testimonial: 'testimonials',
  blog: 'blog',
}
