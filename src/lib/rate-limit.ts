import 'server-only'
import { createHash } from 'node:crypto'
import { isIP } from 'node:net'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

export interface RateLimitConfig {
  limit: number
  windowMs: number
}

interface RateLimitBucket {
  count: number
  resetAt: number
}

interface SharedRateLimiter {
  limit(identifier: string): Promise<{
    success: boolean
    remaining: number
    reset: number
    reason?: string
  }>
}

const requestBuckets = new Map<string, RateLimitBucket>()
const sharedLimiters = new Map<string, SharedRateLimiter>()
const MAX_BUCKETS = 5_000
const CLEANUP_INTERVAL_MS = 60_000
const SHARED_STORE_FAILURE_WINDOW_MS = 60_000
let nextCleanupAt = 0
let redisClient: Redis | undefined
let sharedStoreFailureLogged = false

export const CONTACT_RATE_LIMIT: RateLimitConfig = {
  limit: 5,
  windowMs: 15 * 60 * 1000,
}

export const AUTH_RATE_LIMIT: RateLimitConfig = {
  limit: 5,
  windowMs: 15 * 60 * 1000,
}

export const ADMIN_WRITE_RATE_LIMIT: RateLimitConfig = {
  limit: 120,
  windowMs: 15 * 60 * 1000,
}

export const ADMIN_UPLOAD_RATE_LIMIT: RateLimitConfig = {
  limit: 8,
  windowMs: 60 * 60 * 1000,
}

export const NEWSLETTER_RATE_LIMIT: RateLimitConfig = {
  limit: 3,
  windowMs: 60 * 60 * 1000,
}

function pruneExpiredEntries(now: number) {
  if (now < nextCleanupAt) return
  nextCleanupAt = now + CLEANUP_INTERVAL_MS

  for (const [key, bucket] of requestBuckets) {
    if (bucket.resetAt <= now) requestBuckets.delete(key)
  }
}

function makeRoom() {
  if (requestBuckets.size < MAX_BUCKETS) return
  const oldestKey = requestBuckets.keys().next().value
  if (oldestKey !== undefined) requestBuckets.delete(oldestKey)
}

function checkLocalRateLimit(
  identifier: string,
  config: RateLimitConfig,
  scope: string
): { allowed: boolean; remaining: number; resetMs: number } {
  const now = Date.now()
  pruneExpiredEntries(now)

  const boundedIdentifier = identifier.trim().slice(0, 96) || 'unknown'
  const key = `${scope}:${boundedIdentifier}:${config.limit}:${config.windowMs}`
  let bucket = requestBuckets.get(key)

  if (!bucket || bucket.resetAt <= now) {
    makeRoom()
    bucket = { count: 0, resetAt: now + config.windowMs }
    requestBuckets.set(key, bucket)
  }

  if (bucket.count >= config.limit) {
    return {
      allowed: false,
      remaining: 0,
      resetMs: Math.max(0, bucket.resetAt - now),
    }
  }

  bucket.count += 1
  requestBuckets.delete(key)
  requestBuckets.set(key, bucket)

  return {
    allowed: true,
    remaining: config.limit - bucket.count,
    resetMs: 0,
  }
}

function getSharedLimiter(
  scope: string,
  config: RateLimitConfig
): SharedRateLimiter | null {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim() || process.env.KV_REST_API_URL?.trim()
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || process.env.KV_REST_API_TOKEN?.trim()

  if (
    !redisUrl ||
    !redisToken
  ) {
    return null
  }

  const key = `${scope}:${config.limit}:${config.windowMs}`
  const existing = sharedLimiters.get(key)
  if (existing) return existing

  redisClient ??= new Redis({ url: redisUrl, token: redisToken })
  const duration = `${config.windowMs} ms` as `${number} ms`
  const limiter = new Ratelimit({
    redis: redisClient,
    limiter: Ratelimit.slidingWindow(config.limit, duration),
    prefix: `sada:ratelimit:${scope}:${config.limit}:${config.windowMs}`,
    timeout: 1_000,
  })

  sharedLimiters.set(key, limiter)
  return limiter
}

function unavailableRateLimitResult() {
  if (!sharedStoreFailureLogged) {
    sharedStoreFailureLogged = true
    console.error('[rate-limit] Shared rate limit store is unavailable.')
  }

  return {
    allowed: false,
    remaining: 0,
    resetMs: SHARED_STORE_FAILURE_WINDOW_MS,
  }
}

export async function checkRateLimit(
  identifier: string,
  config: RateLimitConfig,
  scope = 'default'
): Promise<{ allowed: boolean; remaining: number; resetMs: number }> {
  if (process.env.NODE_ENV !== 'production') {
    return checkLocalRateLimit(identifier, config, scope)
  }

  try {
    const limiter = getSharedLimiter(scope, config)
    if (!limiter) return unavailableRateLimitResult()

    const boundedIdentifier = identifier.trim().slice(0, 96) || 'unknown'
    const hashedIdentifier = createHash('sha256').update(boundedIdentifier).digest('hex')
    const result = await limiter.limit(hashedIdentifier)
    if (result.reason === 'timeout') return unavailableRateLimitResult()

    return {
      allowed: result.success,
      remaining: result.remaining,
      resetMs: result.success ? 0 : Math.max(0, result.reset - Date.now()),
    }
  } catch {
    return unavailableRateLimitResult()
  }
}

type HeaderContainer = {
  get?: (name: string) => string | null
  [key: string]: unknown
}

function readHeader(request: { headers?: unknown }, name: string): string | null {
  const headers = request.headers
  if (headers instanceof Headers) return headers.get(name)
  if (!headers || typeof headers !== 'object') return null

  const candidate = headers as HeaderContainer
  if (typeof candidate.get === 'function') return candidate.get(name)

  const value = candidate[name] ?? candidate[name.toLowerCase()]
  if (Array.isArray(value)) return value.map(String).join(', ')
  return value == null ? null : String(value)
}

const trustedProxyHeaders = new Set([
  'x-forwarded-for',
  'x-real-ip',
  'cf-connecting-ip',
  'x-vercel-forwarded-for',
])

/**
 * Trust only explicitly configured proxies or Vercel's rewritten client-IP header.
 */
export function getClientIp(request: { headers?: unknown }): string {
  const configuredHeader = process.env.TRUSTED_PROXY_HEADER?.trim().toLowerCase()
  const headerName = configuredHeader || (
    process.env.VERCEL === '1' ? 'x-vercel-forwarded-for' : ''
  )
  if (!headerName || !trustedProxyHeaders.has(headerName)) return 'unknown'

  const raw = readHeader(request, headerName)
  if (!raw || raw.length > 512) return 'unknown'

  const hopsValue = Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? '1', 10)
  const trustedHops = Number.isInteger(hopsValue) ? Math.min(Math.max(hopsValue, 1), 5) : 1
  const candidates = raw.split(',').map((part) => part.trim()).filter(Boolean)
  const candidate = candidates[candidates.length - trustedHops]

  return candidate && isIP(candidate) ? candidate.toLowerCase() : 'unknown'
}
