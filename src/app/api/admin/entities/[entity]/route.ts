import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin, requireAdminMutation } from '@/lib/server-auth'
import {
  createClientSchema,
  createProjectSchema,
  createServiceSchema,
  createTeamMemberSchema,
  createTestimonialSchema,
  updateClientSchema,
  updateProjectSchema,
  updateServiceSchema,
  updateTeamMemberSchema,
  updateTestimonialSchema,
} from '@/lib/validations'
import { validationErrorResponse } from '@/lib/api-response'
import { readJsonBody } from '@/lib/request-body'
import { auditAdminMutation, type AdminResource } from '@/lib/security-audit'

const allowed = new Set(['service', 'project', 'client', 'testimonial', 'team'])

const createSchemas = {
  service: createServiceSchema,
  project: createProjectSchema,
  client: createClientSchema,
  testimonial: createTestimonialSchema,
  team: createTeamMemberSchema,
}

const updateSchemas = {
  service: updateServiceSchema,
  project: updateProjectSchema,
  client: updateClientSchema,
  testimonial: updateTestimonialSchema,
  team: updateTeamMemberSchema,
}

async function getCollection(entity: string) {
  switch (entity) {
    case 'service': return db.service
    case 'project': return db.project
    case 'client': return db.client
    case 'testimonial': return db.testimonial
    case 'team': return db.teamMember
    default: return null
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ entity: string }> }) {
  const auth = await requireAdmin(request)
  if (auth instanceof NextResponse) return auth
  const { entity } = await params
  if (!allowed.has(entity)) return NextResponse.json({ success: false, error: 'القسم غير مدعوم' }, { status: 400 })
  const collection = await getCollection(entity)
  if (!collection) return NextResponse.json({ success: false, error: 'القسم غير موجود' }, { status: 400 })

  const items = await (collection as any).findMany({ orderBy: { order: 'asc' } })
  return NextResponse.json({ success: true, items })
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ entity: string }> }) {
  const auth = await requireAdminMutation(request)
  if (auth instanceof NextResponse) return auth
  const { entity } = await params
  if (!allowed.has(entity)) return NextResponse.json({ success: false, error: 'القسم غير مدعوم' }, { status: 400 })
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
  const parsed = createSchemas[entity as keyof typeof createSchemas].safeParse(body)
  if (!parsed.success) return validationErrorResponse(parsed.error)
  const collection = await getCollection(entity)
  const item = await (collection as any).create({ data: normalizeData(entity, parsed.data as Record<string, unknown>) })
  auditAdminMutation('create', entity as AdminResource)
  return NextResponse.json({ success: true, item })
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ entity: string }> }) {
  const auth = await requireAdminMutation(request)
  if (auth instanceof NextResponse) return auth
  const { entity } = await params
  if (!allowed.has(entity)) return NextResponse.json({ success: false, error: 'القسم غير مدعوم' }, { status: 400 })
  let body: { id: string } & Record<string, unknown>
  try {
    const result = await readJsonBody(request, 256 * 1024)
    if (!result.ok) return result.response
    if (!result.value || typeof result.value !== 'object' || Array.isArray(result.value)) {
      return NextResponse.json({ success: false, error: 'JSON object required' }, { status: 400 })
    }
    body = result.value as { id: string } & Record<string, unknown>
  } catch {
    return NextResponse.json({ success: false, error: 'طلب JSON غير صالح' }, { status: 400 })
  }
  if (!body.id) return NextResponse.json({ success: false, error: 'المعرف مطلوب' }, { status: 400 })
  const parsed = updateSchemas[entity as keyof typeof updateSchemas].safeParse(body)
  if (!parsed.success) return validationErrorResponse(parsed.error)
  const collection = await getCollection(entity)
  const item = await (collection as any).update({ where: { id: body.id }, data: normalizeData(entity, parsed.data as Record<string, unknown>, true) })
  auditAdminMutation('update', entity as AdminResource)
  return NextResponse.json({ success: true, item })
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ entity: string }> }) {
  const auth = await requireAdminMutation(request)
  if (auth instanceof NextResponse) return auth
  const { entity } = await params
  if (!allowed.has(entity)) return NextResponse.json({ success: false, error: 'القسم غير مدعوم' }, { status: 400 })
  let body: { id?: string }
  try {
    const result = await readJsonBody(request, 16 * 1024)
    if (!result.ok) return result.response
    if (!result.value || typeof result.value !== 'object' || Array.isArray(result.value)) {
      return NextResponse.json({ success: false, error: 'JSON object required' }, { status: 400 })
    }
    body = result.value as { id?: string }
  } catch {
    return NextResponse.json({ success: false, error: 'طلب JSON غير صالح' }, { status: 400 })
  }
  const { id } = body
  if (!id) return NextResponse.json({ success: false, error: 'المعرف مطلوب' }, { status: 400 })
  const collection = await getCollection(entity)
  await (collection as any).delete({ where: { id } })
  auditAdminMutation('delete', entity as AdminResource)
  return NextResponse.json({ success: true })
}

function normalizeData(entity: string, body: Record<string, unknown>, isPatch = false) {
  const clean: Record<string, unknown> = {}
  const fields: Record<string, string[]> = {
    service: ['title', 'slug', 'description', 'icon', 'process', 'benefits', 'order', 'published'],
    project: ['title', 'slug', 'description', 'challenge', 'solution', 'results', 'category', 'thumbnail', 'images', 'technologies', 'client', 'year', 'featured', 'published', 'order', 'previewUrl'],
    client: ['name', 'logo', 'website', 'workDescription', 'caseStudyLink', 'featured', 'order'],
    testimonial: ['name', 'role', 'company', 'content', 'rating', 'image', 'featured', 'order'],
    team: ['name', 'role', 'bio', 'image', 'order', 'published'],
  }

  for (const field of fields[entity] ?? []) {
    if (body[field] !== undefined) clean[field] = body[field]
  }
  if ('order' in clean) {
    const order = typeof clean.order === 'number' ? clean.order : Number(clean.order)
    clean.order = Number.isInteger(order) && order >= 0 ? order : 0
  }
  if ('rating' in clean) {
    const rating = typeof clean.rating === 'number' ? clean.rating : Number(clean.rating)
    clean.rating = Number.isInteger(rating) ? Math.min(5, Math.max(1, rating)) : 5
  }
  if ('published' in clean) clean.published = typeof clean.published === 'boolean' ? clean.published : clean.published === 'true'
  if ('featured' in clean) clean.featured = typeof clean.featured === 'boolean' ? clean.featured : clean.featured === 'true'
  if (!isPatch && entity === 'service' && !clean.slug && typeof clean.title === 'string') clean.slug = clean.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  if (!isPatch && entity === 'project' && !clean.slug && typeof clean.title === 'string') clean.slug = clean.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return clean
}
