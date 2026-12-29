import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdminMutation } from '@/lib/server-auth'
import {
  updateBlogPostSchema,
  updateClientSchema,
  updateProjectSchema,
  updateServiceSchema,
  updateTeamMemberSchema,
  updateTestimonialSchema,
} from '@/lib/validations'
import { validationErrorResponse } from '@/lib/api-response'
import { readJsonBody } from '@/lib/request-body'
import { auditAdminMutation, type AdminResource } from '@/lib/security-audit'

const allowed = new Set(['projects', 'services', 'team', 'clients', 'testimonials', 'blog', 'contact'])

const updateSchemas = {
  projects: updateProjectSchema,
  services: updateServiceSchema,
  team: updateTeamMemberSchema,
  clients: updateClientSchema,
  testimonials: updateTestimonialSchema,
  blog: updateBlogPostSchema,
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

export async function PUT(request: NextRequest, { params }: { params: Promise<{ entity: string; id: string }> }) {
  const auth = await requireAdminMutation(request)
  if (auth instanceof NextResponse) return auth
  const { entity, id } = await params
  if (!allowed.has(entity) || !id) return NextResponse.json({ success: false, error: 'القسم أو المعرف غير صالح' }, { status: 400 })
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
    const parsed = updateSchemas[entity as keyof typeof updateSchemas].safeParse(body)
    if (!parsed.success) return validationErrorResponse(parsed.error)
    body = parsed.data as Record<string, unknown>
  } else if (body.read !== undefined && typeof body.read !== 'boolean') {
    return NextResponse.json({ success: false, error: 'قيمة القراءة غير صالحة' }, { status: 400 })
  }
  const data = filterData(entity, body)
  if (Object.keys(data).length === 0) return NextResponse.json({ success: false, error: 'لا توجد بيانات للتحديث' }, { status: 400 })
  const target = collection(entity)
  const item = await (target as any).update({ where: { id }, data })
  auditAdminMutation('update', entity as AdminResource)
  return NextResponse.json(item)
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ entity: string; id: string }> }) {
  const auth = await requireAdminMutation(request)
  if (auth instanceof NextResponse) return auth
  const { entity, id } = await params
  if (!allowed.has(entity) || !id) return NextResponse.json({ success: false, error: 'القسم أو المعرف غير صالح' }, { status: 400 })
  if (entity === 'contact') {
    await db.contactMessage.delete({ where: { id } })
  } else {
    const target = collection(entity)
    await (target as any).delete({ where: { id } })
  }
  auditAdminMutation('delete', entity as AdminResource)
  return NextResponse.json({ success: true })
}

function filterData(entity: string, body: Record<string, unknown>) {
  const fields: Record<string, string[]> = {
    projects: ['title', 'slug', 'description', 'challenge', 'solution', 'results', 'category', 'thumbnail', 'images', 'technologies', 'client', 'year', 'featured', 'published', 'order', 'previewUrl'],
    services: ['title', 'slug', 'description', 'icon', 'process', 'benefits', 'published', 'order'],
    team: ['name', 'role', 'bio', 'image', 'published', 'order'],
    clients: ['name', 'logo', 'website', 'workDescription', 'caseStudyLink', 'featured', 'order'],
    testimonials: ['name', 'role', 'company', 'content', 'rating', 'image', 'featured', 'order'],
    blog: ['title', 'slug', 'excerpt', 'content', 'coverImage', 'category', 'published', 'authorName'],
    contact: ['read'],
  }
  const clean: Record<string, unknown> = {}
  for (const field of fields[entity] || []) {
    if (body[field] !== undefined) clean[field] = body[field]
  }
  if ('order' in clean) clean.order = Number(clean.order) || 0
  if ('rating' in clean) clean.rating = Math.min(5, Math.max(1, Number(clean.rating) || 5))
  for (const field of ['published', 'featured', 'read']) {
    if (field in clean) clean[field] = Boolean(clean[field])
  }
  return clean
}
