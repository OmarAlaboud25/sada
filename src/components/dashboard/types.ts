// ─── Dashboard Types ──────────────────────────────────────────────────────
// All TypeScript interfaces used across dashboard modules.

export interface Stats {
  totalProjects: number
  featuredClients: number
  totalMessages: number
  publishedPosts: number
  unreadMessages: number
}

export interface Project {
  id: string
  title: string
  slug: string
  description: string
  category: string
  client: string | null
  year: string | null
  featured: boolean
  published: boolean
  order: number
  thumbnail: string | null
  previewUrl?: string | null
  [key: string]: unknown
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  company: string | null
  service: string | null
  message: string
  read: boolean
  createdAt: string
  [key: string]: unknown
}

export interface Service {
  id: string
  title: string
  slug: string
  description: string
  icon: string
  published: boolean
  order: number
  [key: string]: unknown
}

export interface TeamMember {
  id: string
  name: string
  role: string
  bio: string | null
  image: string | null
  published: boolean
  order: number
  [key: string]: unknown
}

export interface Client {
  id: string
  name: string
  logo: string | null
  website: string | null
  featured: boolean
  order: number
  caseStudyLink?: string | null
  workDescription?: string | null
  [key: string]: unknown
}

export interface Testimonial {
  id: string
  name: string
  role: string
  company: string
  content: string
  image: string | null
  rating: number
  featured: boolean
  order: number
  [key: string]: unknown
}

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string | null
  category: string | null
  published: boolean
  authorName: string | null
  content?: string | null
  createdAt: string
  [key: string]: unknown
}

export interface BlogFormState {
  title: string
  slug: string
  excerpt: string
  content: string
  category: string
  published: boolean
  authorName: string
}

/** Generic modal state for all CRUD sections */
export interface ModalState<T> {
  open: boolean
  mode: 'add' | 'edit'
  data: T | null
}

export interface DeleteDialogState {
  open: boolean
  type: string
  id: string
  name: string
}

/** Navigation section definition */
export interface NavSection {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}
