const { test } = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')
const { NextRequest, NextResponse } = require('next/server')
const sharp = require('sharp')
const { createHash } = require('node:crypto')

function load(relativePath, overrides = {}) {
  const filename = path.resolve(__dirname, '..', relativePath)
  const source = ts.transpileModule(require('node:fs').readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText
  const module = { exports: {} }
  const customRequire = name => Object.hasOwn(overrides, name) ? overrides[name] : require(name)
  vm.runInThisContext('(function(require, module, exports) {' + source + '\n})', { filename })(
    customRequire,
    module,
    module.exports,
  )
  return module.exports
}

async function withEnvironment(values, callback) {
  const previous = new Map()
  for (const [key, value] of Object.entries(values)) {
    previous.set(key, process.env[key])
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }

  try {
    return await callback()
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
}

function authModule(token, rateLimit = () => ({ allowed: true, remaining: 1, resetMs: 0 })) {
  const getPasswordVersion = (password = process.env.ADMIN_PASSWORD ?? '') =>
    createHash('sha256').update(password, 'utf8').digest('base64url')
  const normalizedToken = token?.role === 'admin' && !token.adminPasswordVersion
    ? { ...token, adminPasswordVersion: getPasswordVersion() }
    : token

  return load('src/lib/server-auth.ts', {
    'server-only': {},
    'next-auth/jwt': { getToken: async () => normalizedToken },
    '@/lib/auth-version': { getAdminPasswordVersion: getPasswordVersion },
    '@/lib/rate-limit': {
      ADMIN_WRITE_RATE_LIMIT: { limit: 120, windowMs: 900_000 },
      checkRateLimit: rateLimit,
    },
    '@/lib/api-response': {
      rateLimitResponse: () => NextResponse.json({ success: false }, { status: 429 }),
    },
  })
}

function loadAuthOptions() {
  return load('src/lib/auth.ts', {
    'server-only': {},
    'next-auth/providers/credentials': () => ({ id: 'credentials' }),
    '@/lib/rate-limit': {
      AUTH_RATE_LIMIT: { limit: 5, windowMs: 900_000 },
      checkRateLimit: async () => ({ allowed: true, remaining: 4, resetMs: 0 }),
      getClientIp: () => '203.0.113.10',
    },
    '@/lib/auth-version': load('src/lib/auth-version.ts', { 'server-only': {} }),
    '@/lib/security-audit': { auditAdminLogin: () => undefined },
  })
}

function jsonRequest(method, origin, body = '{}', contentLength) {
  const headers = { origin, 'content-type': 'application/json' }
  if (contentLength !== undefined) headers['content-length'] = String(contentLength)
  return new NextRequest('https://sada.test/api/admin/content', {
    method,
    headers,
    body,
  })
}

test('Vercel client IP header separates limiter buckets and ignores unconfigured forwarding headers', async () => {
  const limiter = load('src/lib/rate-limit.ts', { 'server-only': {} })
  const options = { limit: 1, windowMs: 60_000 }

  await withEnvironment({
    TRUSTED_PROXY_HEADER: undefined,
    TRUSTED_PROXY_HOPS: undefined,
    VERCEL: undefined,
  }, async () => {
    assert.equal(
      limiter.getClientIp({ headers: new Headers({ 'x-forwarded-for': '203.0.113.10' }) }),
      'unknown',
    )
  })

  await withEnvironment({
    TRUSTED_PROXY_HEADER: undefined,
    TRUSTED_PROXY_HOPS: '1',
    VERCEL: '1',
  }, async () => {
    const firstIp = limiter.getClientIp({ headers: new Headers({ 'x-vercel-forwarded-for': '203.0.113.10' }) })
    const secondIp = limiter.getClientIp({ headers: new Headers({ 'x-vercel-forwarded-for': '198.51.100.22' }) })
    const scope = `security-test-${Date.now()}`

    assert.equal(firstIp, '203.0.113.10')
    assert.equal(secondIp, '198.51.100.22')
    assert.equal((await limiter.checkRateLimit(firstIp, options, scope)).allowed, true)
    assert.equal((await limiter.checkRateLimit(secondIp, options, scope)).allowed, true)
    assert.equal((await limiter.checkRateLimit(firstIp, options, scope)).allowed, false)
  })
})

test('production rate limiting fails closed when the shared Redis store is missing', async () => {
  const limiter = load('src/lib/rate-limit.ts', { 'server-only': {} })

  const result = await withEnvironment({
    NODE_ENV: 'production',
    UPSTASH_REDIS_REST_URL: undefined,
    UPSTASH_REDIS_REST_TOKEN: undefined,
    KV_REST_API_URL: undefined,
    KV_REST_API_TOKEN: undefined,
  }, () => limiter.checkRateLimit('203.0.113.10', { limit: 1, windowMs: 60_000 }, 'test'))

  assert.equal(result.allowed, false)
  assert.equal(result.remaining, 0)
  assert.ok(result.resetMs > 0)
})

test('production rate limiting accepts Vercel Marketplace Redis environment names', async () => {
  let redisOptions
  class SuccessRatelimit {
    static slidingWindow() {
      return { type: 'sliding-window' }
    }

    constructor() {}

    async limit() {
      return { success: true, remaining: 1, reset: Date.now() + 60_000 }
    }
  }

  const limiter = load('src/lib/rate-limit.ts', {
    'server-only': {},
    '@upstash/ratelimit': { Ratelimit: SuccessRatelimit },
    '@upstash/redis': { Redis: class MockRedis {
      constructor(options) {
        redisOptions = options
      }
    } },
  })
  const result = await withEnvironment({
    NODE_ENV: 'production',
    UPSTASH_REDIS_REST_URL: undefined,
    UPSTASH_REDIS_REST_TOKEN: undefined,
    KV_REST_API_URL: 'https://redis.test',
    KV_REST_API_TOKEN: 'test-token',
  }, () => limiter.checkRateLimit('203.0.113.10', { limit: 1, windowMs: 60_000 }, 'test'))

  assert.equal(result.allowed, true)
  assert.equal(result.remaining, 1)
  assert.deepEqual(redisOptions, { url: 'https://redis.test', token: 'test-token' })
})

test('production rate limiting fails closed when Redis times out', async () => {
  class TimeoutRatelimit {
    static slidingWindow() {
      return { type: 'sliding-window' }
    }

    constructor() {}

    async limit() {
      return {
        success: true,
        remaining: 1,
        reset: Date.now() + 60_000,
        reason: 'timeout',
      }
    }
  }

  const limiter = load('src/lib/rate-limit.ts', {
    'server-only': {},
    '@upstash/ratelimit': { Ratelimit: TimeoutRatelimit },
    '@upstash/redis': { Redis: class MockRedis {} },
  })

  const result = await withEnvironment({
    NODE_ENV: 'production',
    UPSTASH_REDIS_REST_URL: 'https://redis.test',
    UPSTASH_REDIS_REST_TOKEN: 'test-token',
  }, () => limiter.checkRateLimit('203.0.113.10', { limit: 1, windowMs: 60_000 }, 'test'))

  assert.equal(result.allowed, false)
  assert.equal(result.remaining, 0)
  assert.ok(result.resetMs > 0)
})

test('production rate limiting stores hashed identifiers in the shared Redis store', async () => {
  let limiterOptions
  let observedIdentifier
  class SuccessRatelimit {
    static slidingWindow(limit, duration) {
      return { limit, duration }
    }

    constructor(options) {
      limiterOptions = options
    }

    async limit(identifier) {
      observedIdentifier = identifier
      return { success: true, remaining: 2, reset: Date.now() + 60_000 }
    }
  }

  const limiter = load('src/lib/rate-limit.ts', {
    'server-only': {},
    '@upstash/ratelimit': { Ratelimit: SuccessRatelimit },
    '@upstash/redis': { Redis: class MockRedis {} },
  })
  const result = await withEnvironment({
    NODE_ENV: 'production',
    UPSTASH_REDIS_REST_URL: 'https://redis.test',
    UPSTASH_REDIS_REST_TOKEN: 'test-token',
  }, () => limiter.checkRateLimit('203.0.113.10', { limit: 3, windowMs: 60_000 }, 'contact'))

  assert.equal(result.allowed, true)
  assert.equal(result.remaining, 2)
  assert.match(observedIdentifier, /^[a-f0-9]{64}$/u)
  assert.equal(limiterOptions.prefix, 'sada:ratelimit:contact:3:60000')
  assert.equal(limiterOptions.limiter.duration, '60000 ms')
})

test('non-admin users cannot pass the mutation guard', async () => {
  const auth = authModule({ sub: 'user-1', role: 'user' })
  const response = await auth.requireAdminMutation(
    new NextRequest('https://sada.test/api/admin/content', {
      method: 'PUT',
      headers: { origin: 'https://sada.test' },
    }),
  )

  assert.equal(response.status, 401)
})

test('admin sessions created with an old password are rejected after password rotation', async () => {
  const oldPassword = 'a'.repeat(32)
  const newPassword = 'b'.repeat(32)
  const oldVersion = createHash('sha256').update(oldPassword, 'utf8').digest('base64url')
  const auth = authModule({
    sub: 'admin-test',
    role: 'admin',
    adminPasswordVersion: oldVersion,
  })

  const response = await withEnvironment({ ADMIN_PASSWORD: newPassword }, () =>
    auth.requireAdmin(new NextRequest('https://sada.test/api/admin/content')),
  )

  assert.equal(response.status, 401)
})

test('production admin sessions are rejected when NEXTAUTH_SECRET is too short', async () => {
  const auth = authModule({ sub: 'admin-test', role: 'admin' })
  const response = await withEnvironment({
    NODE_ENV: 'production',
    NEXTAUTH_SECRET: 'short-secret',
  }, () => auth.requireAdmin(new NextRequest('https://sada.test/api/admin/content')))

  assert.equal(response.status, 401)
})

test('password rotation removes the admin identity from an existing NextAuth session', async () => {
  let oldToken
  await withEnvironment({ ADMIN_PASSWORD: 'a'.repeat(32) }, async () => {
    const auth = loadAuthOptions()
    oldToken = await auth.authOptions.callbacks.jwt({
      token: {},
      user: { role: 'admin', name: 'SADA Admin' },
    })
  })

  await withEnvironment({ ADMIN_PASSWORD: 'b'.repeat(32) }, async () => {
    const auth = loadAuthOptions()
    const rotatedToken = await auth.authOptions.callbacks.jwt({ token: oldToken })
    const session = await auth.authOptions.callbacks.session({
      session: {
        user: { id: 'admin', name: 'SADA Admin', role: 'admin' },
        expires: new Date(Date.now() + 60_000).toISOString(),
      },
      token: rotatedToken,
    })

    assert.equal(rotatedToken.role, undefined)
    assert.equal(session.user, undefined)
  })
})

test('admin mutation guard rejects a foreign Origin before consuming a rate-limit slot', async () => {
  let rateLimitCalls = 0
  const auth = authModule(
    { sub: 'admin-test', role: 'admin' },
    () => {
      rateLimitCalls += 1
      return { allowed: true, remaining: 1, resetMs: 0 }
    },
  )

  const response = await withEnvironment({ NEXTAUTH_URL: 'https://sada.test' }, () =>
    auth.requireAdminMutation(jsonRequest('PUT', 'https://attacker.test')),
  )

  assert.equal(response.status, 403)
  assert.equal(rateLimitCalls, 0)
})

test('admin content route rejects an oversized declared body without writing to the database', async () => {
  let writes = 0
  const auth = authModule({ sub: 'admin-test', role: 'admin' })
  const bodyReader = load('src/lib/request-body.ts', { 'server-only': {} })
  const route = load('src/app/api/admin/content/route.ts', {
    '@/lib/server-auth': auth,
    '@/lib/request-body': bodyReader,
    '@/lib/security-audit': { auditAdminMutation: () => undefined },
    '@/lib/db': { db: { pageContent: { upsert: async () => { writes += 1 } } } },
  })

  const response = await withEnvironment({ NEXTAUTH_URL: 'https://sada.test' }, () =>
    route.PUT(jsonRequest('PUT', 'https://sada.test', '{}', 16 * 1024 + 1)),
  )

  assert.equal(response.status, 413)
  assert.equal(writes, 0)
})

function uploadRoute({ token, createAsset }) {
  const auth = authModule(token)
  const bodyReader = load('src/lib/request-body.ts', { 'server-only': {} })
  const rateLimit = {
    ADMIN_UPLOAD_RATE_LIMIT: { limit: 8, windowMs: 3_600_000 },
    checkRateLimit: () => ({ allowed: true, remaining: 7, resetMs: 0 }),
  }
  return load('src/app/api/admin/upload/route.ts', {
    '@/lib/server-auth': auth,
    '@/lib/request-body': bodyReader,
    '@/lib/security-audit': { auditAdminMutation: () => undefined },
    '@/lib/rate-limit': rateLimit,
    '@/lib/api-response': {
      rateLimitResponse: () => NextResponse.json({ success: false }, { status: 429 }),
    },
    '@/lib/db': { db: { mediaAsset: { create: createAsset } } },
  })
}

async function uploadRequest(file) {
  const form = new FormData()
  form.set('file', file)
  return new NextRequest('https://sada.test/api/admin/upload', {
    method: 'POST',
    headers: { origin: 'https://sada.test' },
    body: form,
  })
}

test('unsupported upload types are rejected without creating a media record', async () => {
  let writes = 0
  const route = uploadRoute({
    token: { sub: 'admin-test', role: 'admin' },
    createAsset: async () => {
      writes += 1
      return { id: 'mock-asset' }
    },
  })
  const response = await route.POST(
    await uploadRequest(new File(['<svg/>'], 'test.svg', { type: 'image/svg+xml' })),
  )

  assert.equal(response.status, 400)
  assert.equal(writes, 0)
})

test('a tiny valid-signature PNG uses only the mocked database adapter', async () => {
  const savedRecords = []
  const route = uploadRoute({
    token: { sub: 'admin-test', role: 'admin' },
    createAsset: async ({ data }) => {
      savedRecords.push(data)
      return { id: 'mock-asset' }
    },
  })
  const png = await sharp({
    create: {
      width: 1,
      height: 1,
      channels: 4,
      background: { r: 32, g: 64, b: 96, alpha: 1 },
    },
  }).png().toBuffer()
  const response = await route.POST(
    await uploadRequest(new File([png], 'test.png', { type: 'image/png' })),
  )

  assert.equal(response.status, 200)
  assert.equal(savedRecords.length, 1)
  assert.equal(savedRecords[0].name, 'test.png')
  assert.equal(savedRecords[0].mimeType, 'image/png')
})

test('image files with a valid signature but invalid image data are rejected without database writes', async () => {
  let writes = 0
  const route = uploadRoute({
    token: { sub: 'admin-test', role: 'admin' },
    createAsset: async () => {
      writes += 1
      return { id: 'mock-asset' }
    },
  })
  const pngSignatureOnly = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const response = await route.POST(
    await uploadRequest(new File([pngSignatureOnly], 'broken.png', { type: 'image/png' })),
  )

  assert.equal(response.status, 400)
  assert.equal(writes, 0)
})

test('navigation and image URLs reject executable schemes while allowing HTTP(S) and same-site paths', () => {
  const safeLinks = load('src/lib/safe-link.ts')
  const schemas = load('src/lib/validations.ts', {
    '@/lib/safe-link': safeLinks,
  })

  assert.equal(safeLinks.safeNavigationHref('javascript:alert(1)'), null)
  assert.equal(safeLinks.safeNavigationHref('data:text/html,<script>alert(1)</script>'), null)
  assert.equal(safeLinks.safeNavigationHref('//attacker.example/path'), null)
  assert.equal(safeLinks.safeNavigationHref('https://example.com/logo.png'), 'https://example.com/logo.png')
  assert.equal(safeLinks.safeNavigationHref('/uploads/logo.png'), '/uploads/logo.png')

  assert.equal(schemas.createClientSchema.safeParse({ name: 'Example', website: 'javascript:alert(1)' }).success, false)
  assert.equal(schemas.createClientSchema.safeParse({ name: 'Example', caseStudyLink: 'data:text/html,evil' }).success, false)
  assert.equal(schemas.createProjectSchema.safeParse({
    title: 'Example',
    slug: 'example',
    description: 'A valid project description',
    category: 'Design',
    previewUrl: 'javascript:alert(1)',
  }).success, false)
  assert.equal(schemas.createProjectSchema.safeParse({
    title: 'Example',
    slug: 'example',
    description: 'A valid project description',
    category: 'Design',
    previewUrl: 'https://example.com/project',
  }).success, true)
})
