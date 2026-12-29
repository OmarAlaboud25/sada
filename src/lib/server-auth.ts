import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'
import type { JWT } from 'next-auth/jwt'
import {
  ADMIN_WRITE_RATE_LIMIT,
  checkRateLimit,
} from '@/lib/rate-limit'
import { rateLimitResponse } from '@/lib/api-response'
import { getAdminPasswordVersion } from '@/lib/auth-version'

export interface AdminToken extends JWT {
  role: 'admin'
  adminPasswordVersion: string
  name?: string
  sub?: string
}

function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: 'Unauthorized' },
    { status: 401, headers: { 'Cache-Control': 'no-store' } }
  )
}

function forbiddenOriginResponse() {
  return NextResponse.json(
    { success: false, error: 'Cross-origin request rejected.' },
    { status: 403, headers: { 'Cache-Control': 'no-store' } }
  )
}

function isSameOriginMutation(request: NextRequest): boolean {
  const origin = request.headers.get('origin')
  if (!origin || origin === 'null') return false

  try {
    const requestOrigin = request.nextUrl.origin
    const configuredOrigin = process.env.NEXTAUTH_URL
      ? new URL(process.env.NEXTAUTH_URL).origin
      : requestOrigin
    const suppliedOrigin = new URL(origin).origin
    return suppliedOrigin === requestOrigin || suppliedOrigin === configuredOrigin
  } catch {
    return false
  }
}

export async function getAdminToken(request: NextRequest): Promise<AdminToken | null> {
  const secret = process.env.NEXTAUTH_SECRET ?? ''
  if (process.env.NODE_ENV === 'production' && Buffer.byteLength(secret, 'utf8') < 32) {
    return null
  }

  const token = (await getToken({
    req: request,
    secret: secret || undefined,
  })) as AdminToken | null

  if (
    !token ||
    token.role !== 'admin' ||
    token.adminPasswordVersion !== getAdminPasswordVersion()
  ) return null
  return token
}

export async function requireAdmin(
  request: NextRequest
): Promise<AdminToken | NextResponse> {
  const token = await getAdminToken(request)
  return token ?? unauthorizedResponse()
}

/** Require a signed admin session, a same-origin browser request, and a bounded write rate. */
export async function requireAdminMutation(
  request: NextRequest
): Promise<AdminToken | NextResponse> {
  const token = await getAdminToken(request)
  if (!token) return unauthorizedResponse()
  if (!isSameOriginMutation(request)) return forbiddenOriginResponse()

  const limit = await checkRateLimit(
    `admin:${token.sub ?? 'admin'}`,
    ADMIN_WRITE_RATE_LIMIT,
    'admin-write'
  )
  if (!limit.allowed) return rateLimitResponse(limit.resetMs)

  return token
}
