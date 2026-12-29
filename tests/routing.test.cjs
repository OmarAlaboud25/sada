const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')
const { NextRequest, NextResponse } = require('next/server')

function load(relativePath, overrides = {}) {
  const filename = path.resolve(__dirname, '..', relativePath)
  const source = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText
  const module = { exports: {} }
  const customRequire = name => Object.hasOwn(overrides, name) ? overrides[name] : require(name)
  vm.runInThisContext('(function(require, module, exports, __dirname) {' + source + '\n})', { filename })(
    customRequire,
    module,
    module.exports,
    path.dirname(filename),
  )
  return module.exports
}

function createRouteMocks() {
  let databaseCalls = 0
  const db = new Proxy({}, {
    get: () => new Proxy({}, {
      get: (_target, method) => async () => {
        databaseCalls += 1
        if (method === 'findMany') return []
        if (method === 'count') return 0
        return null
      },
    }),
  })
  const unauthorized = () => NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  const schema = { safeParse: value => ({ success: true, data: value }) }
  const overrides = {
    '@/lib/db': { db },
    '@/lib/server-auth': {
      requireAdmin: async () => unauthorized(),
      requireAdminMutation: async () => unauthorized(),
    },
    '@/lib/request-body': {
      readJsonBody: async () => ({ ok: true, value: {} }),
      readRawBody: async () => ({ ok: true, value: '' }),
    },
    '@/lib/security-audit': { auditAdminMutation: () => undefined },
    '@/lib/validations': new Proxy({}, { get: () => schema }),
    '@/lib/api-response': {
      validationErrorResponse: () => NextResponse.json({ success: false }, { status: 400 }),
      rateLimitResponse: () => NextResponse.json({ success: false }, { status: 429 }),
    },
    '@/lib/rate-limit': {
      checkRateLimit: () => ({ allowed: true }),
      getClientIp: () => '127.0.0.1',
      CONTACT_RATE_LIMIT: {},
    },
  }
  return {
    overrides,
    getDatabaseCalls: () => databaseCalls,
  }
}

function request(method, url = 'https://sada.test/api/test') {
  const options = { method }
  if (!['GET', 'HEAD'].includes(method)) {
    options.headers = { 'content-type': 'application/json' }
    options.body = '{}'
  }
  return new NextRequest(url, options)
}

const locale = load('src/lib/locale.ts')

test('the application exposes Arabic as its only supported locale', () => {
  assert.deepEqual(locale.SUPPORTED_LOCALES, ['ar'])
  assert.equal(locale.isLocale('ar'), true)
  assert.equal(locale.isLocale('en'), false)
  assert.equal(locale.normalizeLocale('en'), 'ar')
  assert.equal(locale.getLocaleFromPath('/about'), 'ar')
})

test('localized paths remove the Arabic prefix and preserve query and hash', () => {
  assert.equal(locale.stripLocalePrefix('/ar/about?view=all#team'), '/about?view=all#team')
  assert.equal(locale.stripLocalePrefix('/ar'), '/')
  assert.equal(locale.buildLocalizedPath('/ar/about?old=1#team', 'ar'), '/about?old=1#team')
  assert.equal(locale.buildLocalizedPath('/about?old=1#team', 'ar', '?new=2'), '/about?new=2#team')
  assert.equal(locale.buildLocalizedPath('/about?old=1#team', 'ar', ''), '/about#team')
})

test('the proxy passes requests through with a nonce-based Content Security Policy', async () => {
  const proxyModule = load('src/proxy.ts', {
    './lib/request-body': { readRawBody: async () => ({ ok: true, value: new ArrayBuffer(0) }) },
  })
  const response = await proxyModule.proxy(new NextRequest('https://sada.test/services'))
  const policy = response.headers.get('content-security-policy')

  assert.equal(response.headers.get('x-middleware-next'), '1')
  assert.match(policy, /default-src 'self'/)
  assert.match(policy, /object-src 'none'/)
  assert.match(policy, /frame-ancestors 'none'/)
  const nonce = policy.match(/'nonce-([^']+)'/)?.[1] || ''
  assert.match(nonce, /^[A-Za-z0-9+/]+=*$/u)
  assert.ok(nonce.length >= 32)
  assert.deepEqual(proxyModule.config.matcher, [
    '/api/auth/:path*',
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)',
  ])
})

test('NextAuth keeps its original route handler while auth POSTs remain body-bounded', async () => {
  const nextAuthHandler = async () => NextResponse.json({ ok: true })
  const authRoute = load('src/app/api/auth/[...nextauth]/route.ts', {
    'next-auth': () => nextAuthHandler,
    '@/lib/auth': { authOptions: {} },
  })
  assert.equal(authRoute.GET, nextAuthHandler)
  assert.equal(authRoute.POST, nextAuthHandler)

  const proxyModule = load('src/proxy.ts', {
    './lib/request-body': {
      readRawBody: async (_request, maxBytes) => {
        assert.equal(maxBytes, 16 * 1024)
        return {
          ok: false,
          response: NextResponse.json({ success: false }, { status: 413 }),
        }
      },
    },
  })
  const response = await proxyModule.proxy(new NextRequest('https://sada.test/api/auth/callback/credentials', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'password=example',
  }))
  assert.equal(response.status, 413)
})

test('global Next.js security headers are configured for every route', async () => {
  const config = load('next.config.ts').default
  const rules = await config.headers()
  const globalHeaders = rules.find(rule => rule.source === '/(.*)').headers
  const values = Object.fromEntries(globalHeaders.map(header => [header.key.toLowerCase(), header.value]))

  assert.equal(values['x-frame-options'], 'DENY')
  assert.equal(values['x-content-type-options'], 'nosniff')
  assert.ok(values['permissions-policy'])
})

const protectedHandlers = [
  ['src/app/api/admin/content/route.ts', [['GET', 'GET'], ['PUT', 'PUT']]],
  ['src/app/api/admin/entities/[entity]/route.ts', [['GET', 'GET'], ['POST', 'POST'], ['PATCH', 'PATCH'], ['DELETE', 'DELETE']]],
  ['src/app/api/admin/upload/route.ts', [['POST', 'POST']]],
  ['src/app/api/contact/route.ts', [['GET', 'GET']]],
  ['src/app/api/stats/route.ts', [['GET', 'GET']]],
  ['src/app/api/[entity]/route.ts', [['GET', 'GET'], ['POST', 'POST']]],
  ['src/app/api/[entity]/[id]/route.ts', [['PUT', 'PUT'], ['DELETE', 'DELETE']]],
]

for (const [file, handlers] of protectedHandlers) {
  for (const [exportName, method] of handlers) {
    test(`unauthenticated ${method} ${file} is rejected before database access`, async () => {
      const mocks = createRouteMocks()
      const route = load(file, mocks.overrides)
      const response = await route[exportName](request(method), {
        params: Promise.resolve({ entity: 'projects', id: 'test-id' }),
      })

      assert.equal(response.status, 401)
      assert.equal(mocks.getDatabaseCalls(), 0)
    })
  }
}

test('public comment and stats endpoints remain readable without authentication', async () => {
  const commentMocks = createRouteMocks()
  const comments = load('src/app/api/comments/route.ts', commentMocks.overrides)
  const commentResponse = await comments.GET(request('GET', 'https://sada.test/api/comments'))
  assert.equal(commentResponse.status, 200)
  assert.equal(commentMocks.getDatabaseCalls(), 1)

  const statsMocks = createRouteMocks()
  const stats = load('src/app/api/stats/public/route.ts', statsMocks.overrides)
  const statsResponse = await stats.GET()
  assert.equal(statsResponse.status, 200)
  assert.equal(statsMocks.getDatabaseCalls(), 2)
})

test('every configured navigation destination has an App Router page', () => {
  const { navItems } = load('src/lib/config.ts')
  for (const item of navItems) {
    const page = path.join(__dirname, '../src/app/(marketing)', item.href, 'page.tsx')
    assert.ok(fs.existsSync(page), `${item.href} must have a page`)
  }
})
