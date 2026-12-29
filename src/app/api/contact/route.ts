import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/server-auth'
import { contactMessageSchema } from '@/lib/validations'
import { CONTACT_RATE_LIMIT, checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { rateLimitResponse, validationErrorResponse } from '@/lib/api-response'
import { readJsonBody } from '@/lib/request-body'

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request)
  if (auth instanceof NextResponse) return auth
  const items = await db.contactMessage.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json(items)
}

export async function POST(request: NextRequest) {
  try {
    const limit = await checkRateLimit(getClientIp(request), CONTACT_RATE_LIMIT, 'contact')
    if (!limit.allowed) return rateLimitResponse(limit.resetMs)

    let body: unknown
    try {
      const result = await readJsonBody(request, 16 * 1024)
      if (!result.ok) return result.response
      body = result.value
    } catch {
      return NextResponse.json({ success: false, error: 'طلب JSON غير صالح' }, { status: 400 })
    }
    const parsed = contactMessageSchema.safeParse(body)
    if (!parsed.success) return validationErrorResponse(parsed.error)
    const { name, email, company, message } = parsed.data

    await db.contactMessage.create({
      data: { name: name.slice(0, 100), email: email.slice(0, 254), company: company?.slice(0, 150) || null, message: message.slice(0, 3000) },
    })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ success: false, error: 'تعذر إرسال الرسالة حالياً' }, { status: 500 })
  }
}
