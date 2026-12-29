const assert = require('node:assert/strict')
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100'

async function main() {
  let checks = 0

  for (const route of ['/', '/about', '/services', '/portfolio', '/clients', '/contact', '/login', '/privacy']) {
    const response = await fetch(base + route)
    assert.equal(response.status, 200, route)
    const html = await response.text()
    assert.ok(html.includes('lang="ar"'), 'HTML language ' + route)
    assert.ok(html.includes('dir="rtl"'), 'HTML direction ' + route)
    assert.equal(response.headers.get('x-frame-options'), 'DENY')
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
    if (route === '/') {
      const csp = response.headers.get('content-security-policy') || ''
      const nonce = csp.match(/'nonce-([^']+)'/)?.[1] || ''
      assert.match(nonce, /^[A-Za-z0-9+/]+=*$/u, 'CSP nonce uses the Base64 alphabet')
      assert.ok(html.includes(`nonce="${nonce}"`), 'CSP nonce is applied to page scripts')
    }
    checks++
  }

  for (const [route, destination] of [
    ['/ar/services?view=all', '/services?view=all'],
    ['/en/services?view=all', '/services?view=all'],
    ['/blog/story', '/'],
  ]) {
    const response = await fetch(base + route, { redirect: 'manual' })
    assert.equal(response.status, 308, route)
    assert.equal(new URL(response.headers.get('location'), base).pathname + new URL(response.headers.get('location'), base).search, destination)
    checks++
  }

  const dashboard = await fetch(base + '/dashboard', { redirect: 'manual' })
  assert.equal(dashboard.status, 307)
  const dashboardTarget = new URL(dashboard.headers.get('location'), base)
  assert.equal(dashboardTarget.pathname, '/login')
  assert.equal(dashboardTarget.searchParams.get('callbackUrl'), '/dashboard')
  checks++

  for (const [route, method] of [
    ['/api/blog', 'GET'],
    ['/api/projects', 'GET'],
    ['/api/contact', 'GET'],
    ['/api/admin/content', 'GET'],
    ['/api/admin/entities/project', 'GET'],
    ['/api/projects', 'POST'],
    ['/api/projects/test-id', 'PUT'],
    ['/api/projects/test-id', 'DELETE'],
    ['/api/admin/content', 'PUT'],
    ['/api/admin/upload', 'POST'],
  ]) {
    const response = await fetch(base + route, {
      method,
      headers: method === 'POST' || method === 'PUT' ? { 'content-type': 'application/json' } : {},
      body: method === 'POST' || method === 'PUT' ? '{}' : undefined,
    })
    assert.equal(response.status, 401, method + ' ' + route + ' requires admin')
    checks++
  }

  console.log('Passed ' + checks + ' live HTTP route, redirect, header, and unauthenticated API checks')
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
