import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin, requireAdminMutation } from '@/lib/server-auth'
import { readJsonBody } from '@/lib/request-body'
import { auditAdminMutation } from '@/lib/security-audit'

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request)
  if (auth instanceof NextResponse) return auth

  const items = await db.pageContent.findMany()
  return NextResponse.json({ success: true, content: Object.fromEntries(items.map((item) => [item.key, item.value])) })
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminMutation(request)
  if (auth instanceof NextResponse) return auth

  let body: { key?: string; value?: string }
  try {
    const result = await readJsonBody(request, 16 * 1024)
    if (!result.ok) return result.response
    if (!result.value || typeof result.value !== 'object' || Array.isArray(result.value)) {
      return NextResponse.json({ success: false, error: 'JSON object required' }, { status: 400 })
    }
    body = result.value as { key?: string; value?: string }
  } catch {
    return NextResponse.json({ success: false, error: 'طلب JSON غير صالح' }, { status: 400 })
  }
  if (!body.key || typeof body.value !== 'string') {
    return NextResponse.json({ success: false, error: 'البيانات غير مكتملة' }, { status: 400 })
  }
  if (body.key.length > 200 || body.value.length > 10000) {
    return NextResponse.json({ success: false, error: 'طول البيانات غير صالح' }, { status: 400 })
  }

  const item = await db.pageContent.upsert({
    where: { key: body.key },
    update: { value: body.value },
    create: { key: body.key, value: body.value },
  })
  auditAdminMutation('update', 'content')

  return NextResponse.json({ success: true, item })
}
