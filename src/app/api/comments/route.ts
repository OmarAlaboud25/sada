import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { commentSchema } from '@/lib/validations'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { rateLimitResponse, validationErrorResponse } from '@/lib/api-response'
import { readJsonBody } from '@/lib/request-body'

export async function GET() {
  try {
    const comments = await db.comment.findMany({
      where: { approved: true },
      orderBy: { createdAt: 'desc' },
      take: 30,
    })
    return NextResponse.json({ success: true, comments })
  } catch {
    return NextResponse.json({ success: false, comments: [] }, { status: 200 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const limit = await checkRateLimit(
      getClientIp(request),
      { limit: 5, windowMs: 15 * 60 * 1000 },
      'comments'
    )
    if (!limit.allowed) return rateLimitResponse(limit.resetMs)

    let body: unknown
    try {
      const result = await readJsonBody(request, 8 * 1024)
      if (!result.ok) return result.response
      body = result.value
    } catch {
      return NextResponse.json({ success: false, error: 'طلب JSON غير صالح' }, { status: 400 })
    }
    const parsed = commentSchema.safeParse(body)
    if (!parsed.success) return validationErrorResponse(parsed.error)
    const { name, content, rating } = parsed.data

    const comment = await db.comment.create({
      data: { name: name.slice(0, 80), content: content.slice(0, 1000), rating, approved: false },
    })

    return NextResponse.json({ success: true, comment }, { status: 201 })
  } catch {
    return NextResponse.json({ success: false, error: 'تعذر حفظ التعليق حالياً' }, { status: 500 })
  }
}
