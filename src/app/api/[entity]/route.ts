import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin, requireAdminMutation } from '@/lib/server-auth'
import {
  createBlogPostSchema,
  createClientSchema,
  createProjectSchema,
  createServiceSchema,
  createTeamMemberSchema,
  createTestimonialSchema,
} from '@/lib/validations'
import { validationErrorResponse } from '@/lib/api-response'
import { readJsonBody } from '@/lib/request-body'
import { auditAdminMutation, type AdminResource } from '@/lib/security-audit'

const allowed = new Set(['projects', 'services', 'team', 'clients', 'testimonials', 'blog', 'contact'])

const createSchemas = {
  projects: createProjectSchema,
  services: createServiceSchema,
  team: createTeamMemberSchema,
  clients: createClientSchema,
  testimonials: createTestimonialSchema,
  blog: createBlogPostSchema,
}

function collection(entity: string) {
  switch (entity) {
    case 'projects': return db.project
    case 'services': return db.service
    case 'team': return db.teamMember
    case 'clients': return db.client
    case 'testimonials': return db.testimonial
    case 'blog': return db.blogPost
    case 'contact': return db.contactMessage
    default: return null
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ entity: string }> }) {
  const auth = await requireAdmin(request)
  if (auth instanceof NextResponse) return auth
  const { entity } = await params
  if (!allowed.has(entity)) return NextResponse.json({ success: false, error: 'القسم غير مدعوم' }, { status: 400 })
  const target = collection(entity)
  if (!target) return NextResponse.json({ success: false, error: 'القسم غير موجود' }, { status: 400 })
  const orderBy =
    entity === 'contact' || entity === 'blog'
      ? { createdAt: 'desc' }
      : { order: 'asc' }
  const items = await (target as any).findMany({ orderBy })
  return NextResponse.json(items)
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ entity: string }> }) {
  const auth = await requireAdminMutation(request)
  if (auth instanceof NextResponse) return auth
  const { entity } = await params
  if (!allowed.has(entity) || entity === 'contact') return NextResponse.json({ success: false, error: 'القسم غير مدعوم' }, { status: 400 })
  let body: Record<string, unknown>
  try {
    const result = await readJsonBody(request, 256 * 1024)
    if (!result.ok) return result.response
    if (!result.value || typeof result.value !== 'object' || Array.isArray(result.value)) {
      return NextResponse.json({ success: false, error: 'JSON object required' }, { status: 400 })
    }
    body = result.value as Record<string, unknown>
  } catch {
    return NextResponse.json({ success: false, error: 'طلب JSON غير صالح' }, { status: 400 })
  }
  if (entity !== 'contact') {
    const parsed = createSchemas[entity as keyof typeof createSchemas].safeParse(body)
    if (!parsed.success) return validationErrorResponse(parsed.error)
    body = parsed.data as Record<string, unknown>
  }
  const normalized = normalize(entity, body)
  if (!normalized) return NextResponse.json({ success: false, error: 'البيانات غير مكتملة' }, { status: 400 })
  const target = collection(entity)
  const item = await (target as any).create({ data: normalized })
  auditAdminMutation('create', entity as AdminResource)
  return NextResponse.json(item)
}

function normalize(entity: string, body: Record<string, unknown>) {
  const text = (value: unknown) => typeof value === 'string' ? value.trim() : ''
  if (entity === 'projects') {
    const title = text(body.title)
    const description = text(body.description)
    const category = text(body.category)
    if (!title || !description || !category) return null
    return { title, slug: text(body.slug) || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), description, category, client: text(body.client) || null, year: text(body.year) || null, thumbnail: text(body.thumbnail) || null, previewUrl: text(body.previewUrl) || null, published: typeof body.published === 'boolean' ? body.published : true, featured: body.featured === true, order: Number.isInteger(Number(body.order)) ? Math.max(0, Number(body.order)) : 0 }
  }
  if (entity === 'services') {
    const title = text(body.title)
    const description = text(body.description)
    if (!title || !description) return null
    return { title, slug: text(body.slug) || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), description, icon: text(body.icon) || 'Diamond', published: typeof body.published === 'boolean' ? body.published : true, order: Number.isInteger(Number(body.order)) ? Math.max(0, Number(body.order)) : 0 }
  }
  if (entity === 'team') {
    const name = text(body.name)
    const role = text(body.role)
    if (!name || !role) return null
    return { name, role, bio: text(body.bio) || null, image: text(body.image) || null, published: body.published !== false, order: Number(body.order) || 0 }
  }
  if (entity === 'clients') {
    const name = text(body.name)
    if (!name) return null
    return { name, logo: text(body.logo) || null, website: text(body.website) || null, featured: body.featured === true, order: Number(body.order) || 0 }
  }
  if (entity === 'testimonials') {
    const name = text(body.name)
    const role = text(body.role)
    const company = text(body.company)
    const content = text(body.content)
    if (!name || !role || !company || content.length < 10) return null
    return { name, role, company, content, rating: Math.min(5, Math.max(1, Number(body.rating) || 5)), featured: body.featured === true, order: Number(body.order) || 0 }
  }
  if (entity === 'blog') {
    const title = text(body.title)
    const slug = text(body.slug)
    if (!title || !slug) return null
    return { title, slug, excerpt: text(body.excerpt) || null, content: text(body.content) || null, coverImage: text(body.coverImage) || null, category: text(body.category) || null, published: body.published !== false, authorName: text(body.authorName) || null }
  }
  return null
}
