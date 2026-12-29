import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { newsletterSubscriptionSchema } from '@/lib/validations'
import { NEWSLETTER_RATE_LIMIT, checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { rateLimitResponse, validationErrorResponse } from '@/lib/api-response'
import { readJsonBody } from '@/lib/request-body'

const NEWSLETTER_NAME = 'اشتراك النشرة البريدية'
const NEWSLETTER_MESSAGE = 'طلب الاشتراك في النشرة البريدية.'

export async function POST(request: NextRequest) {
  const limit = await checkRateLimit(getClientIp(request), NEWSLETTER_RATE_LIMIT, 'newsletter')
  if (!limit.allowed) return rateLimitResponse(limit.resetMs)

  let body: unknown
  try {
    const result = await readJsonBody(request, 4 * 1024)
    if (!result.ok) return result.response
    body = result.value
  } catch {
    return NextResponse.json({ success: false, error: 'طلب JSON غير صالح' }, { status: 400 })
  }

  const parsed = newsletterSubscriptionSchema.safeParse(body)
  if (!parsed.success) return validationErrorResponse(parsed.error)

  try {
    const email = parsed.data.email.toLowerCase()
    const existing = await db.contactMessage.findFirst({
      where: { email, name: NEWSLETTER_NAME, message: NEWSLETTER_MESSAGE },
      select: { id: true },
    })

    if (!existing) {
      await db.contactMessage.create({
        data: { name: NEWSLETTER_NAME, email, company: null, message: NEWSLETTER_MESSAGE },
      })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ success: false, error: 'تعذر إتمام الاشتراك حالياً' }, { status: 500 })
  }
}
