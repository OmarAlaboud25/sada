import { randomUUID } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { readRawBody } from './lib/request-body'

function buildContentSecurityPolicy(nonce: string): string {
  const isDevelopment = process.env.NODE_ENV === 'development'
  const scriptSources = ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"]
  if (isDevelopment) scriptSources.push("'unsafe-eval'")

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSources.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https:",
    "connect-src 'self' https: wss:",
    "media-src 'self' data: blob: https:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ]

  if (isDevelopment) directives[5] += ' ws:'
  else directives.push('upgrade-insecure-requests')

  return directives.join('; ')
}

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api/auth/')) {
    if (request.method === 'POST') {
      const body = await readRawBody(request.clone(), 16 * 1024)
      if (!body.ok) return body.response
    }
    return NextResponse.next()
  }

  const nonce = Buffer.from(randomUUID()).toString('base64')
  const contentSecurityPolicy = buildContentSecurityPolicy(nonce)
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('Content-Security-Policy', contentSecurityPolicy)

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  })
  response.headers.set('Content-Security-Policy', contentSecurityPolicy)
  return response
}

export const config = {
  matcher: [
    '/api/auth/:path*',
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)',
  ],
}
