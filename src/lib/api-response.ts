// ─── Unified API Response Helpers ─────────────────────────────────────────────
// All API routes MUST use these helpers to ensure a consistent response shape.
//
// Response shape:
//   Success: { success: true,  data: T }
//   Error:   { success: false, error: string, details?: Record<string,string[]> }
//
// WHY UNIFIED RESPONSES:
// - Frontend can always check `response.success` without guessing shape
// - Structured error details enable inline form field highlighting
// - Consistent HTTP status semantics across all routes
// - Easier to write typed fetch wrappers on the client

import { NextResponse } from 'next/server'
import { ZodError } from 'zod'

export function successResponse<T>(
  data: T,
  status: number = 200
): NextResponse {
  return NextResponse.json({ success: true, data }, { status })
}

export function createdResponse<T>(data: T): NextResponse {
  return successResponse(data, 201)
}

export function errorResponse(
  message: string,
  status: number = 500
): NextResponse {
  return NextResponse.json({ success: false, error: message }, { status })
}

export function validationErrorResponse(error: ZodError): NextResponse {
  const details: Record<string, string[]> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'root'
    if (!details[key]) details[key] = []
    details[key].push(issue.message)
  }
  return NextResponse.json(
    { success: false, error: 'Validation failed', details },
    { status: 400 }
  )
}

export function unauthorizedResponse(): NextResponse {
  return NextResponse.json(
    { success: false, error: 'Unauthorized' },
    { status: 401 }
  )
}

export function notFoundResponse(resource: string = 'Resource'): NextResponse {
  return NextResponse.json(
    { success: false, error: `${resource} not found` },
    { status: 404 }
  )
}

export function conflictResponse(message: string): NextResponse {
  return NextResponse.json(
    { success: false, error: message },
    { status: 409 }
  )
}

export function rateLimitResponse(resetMs = 0): NextResponse {
  const headers = new Headers({ 'Cache-Control': 'no-store' })
  if (resetMs > 0) {
    headers.set('Retry-After', String(Math.max(1, Math.ceil(resetMs / 1000))))
  }

  return NextResponse.json(
    { success: false, error: 'Too many requests. Please try again later.' },
    { status: 429, headers }
  )
}

export function cacheHeaders(ttlSeconds: number = 300, staleWhileRevalidate: number = 600) {
  return {
    'Cache-Control': `public, s-maxage=${ttlSeconds}, stale-while-revalidate=${staleWhileRevalidate}`,
  }
}

export function privateCacheHeaders(ttlSeconds: number = 60) {
  return {
    'Cache-Control': `private, max-age=${ttlSeconds}`,
  }
}

// ─── Prisma error classifier ───────────────────────────────────────────────
// Maps Prisma error codes to meaningful HTTP responses

export function handlePrismaError(error: unknown): NextResponse {
  if (
    error instanceof Error &&
    'code' in error &&
    typeof (error as Record<string, unknown>).code === 'string'
  ) {
    const code = (error as Record<string, string>).code
    if (code === 'P2002') {
      // Unique constraint violation
      return conflictResponse('A record with this value already exists')
    }
    if (code === 'P2025') {
      // Record not found
      return notFoundResponse()
    }
  }
  console.error('[DB Error]', {
    type: error instanceof Error ? error.name : 'UnknownError',
    code:
      error &&
      typeof error === 'object' &&
      'code' in error &&
      typeof error.code === 'string'
        ? error.code
        : undefined,
  })
  return errorResponse('Internal server error')
}
