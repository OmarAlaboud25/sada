// ─── Domain Types ─────────────────────────────────────────────────────────────
// Single source of truth for all domain models used across the app.
// Mirrors the Prisma schema exactly — any schema change should be reflected here.

export interface Project {
  id: string
  title: string
  slug: string
  description: string
  challenge: string | null
  solution: string | null
  results: string | null
  category: string
  thumbnail: string | null
  images: string | null
  technologies: string | null
  client: string | null
  year: string | null
  featured: boolean
  published: boolean
  order: number
  createdAt: string
  updatedAt: string
}

export interface Service {
  id: string
  title: string
  slug: string
  description: string
  icon: string
  process: string | null
  benefits: string | null
  order: number
  published: boolean
  createdAt: string
  updatedAt: string
}

export interface TeamMember {
  id: string
  name: string
  role: string
  bio: string | null
  image: string | null
  order: number
  published: boolean
  createdAt: string
  updatedAt: string
}

export interface Client {
  id: string
  name: string
  logo: string | null
  website: string | null
  featured: boolean
  order: number
  createdAt: string
  updatedAt: string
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
  createdAt: string
  updatedAt: string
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
  updatedAt: string
}

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string | null
  coverImage: string | null
  category: string | null
  tags: string | null
  published: boolean
  authorName: string | null
  createdAt: string
  updatedAt: string
}

export interface SiteSetting {
  id: string
  key: string
  value: string
}

export interface DashboardStats {
  totalProjects: number
  featuredClients: number
  totalMessages: number
  publishedPosts: number
  unreadMessages: number
}

// ─── API Response Types ───────────────────────────────────────────────────────
// All API routes return this unified shape.

export type ApiSuccess<T> = {
  success: true
  data: T
}

export type ApiError = {
  success: false
  error: string
  details?: Record<string, string[]>
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError

// ─── Auth Types ───────────────────────────────────────────────────────────────

export type UserRole = 'admin'

export interface AdminUser {
  id: string
  name: string
  role: UserRole
}

// ─── Navigation ───────────────────────────────────────────────────────────────

export interface NavItem {
  label: string | { en: string; ar: string }
  href: string
  /** If set, clicking scrolls to this element id (home page only) */
  scrollTarget?: string
}
