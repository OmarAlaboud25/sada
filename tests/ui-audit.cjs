const assert = require('node:assert/strict')
const os = require('node:os')
const path = require('node:path')
const { chromium } = require('playwright')
const { AxeBuilder } = require('@axe-core/playwright')

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000'
const routes = ['/', '/about', '/services', '/portfolio', '/clients', '/contact', '/login', '/privacy']
const viewports = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1440, height: 900 },
]

async function main() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  const results = []
  const pageErrors = []
  const invalidLinks = []
  const brokenInternalLinks = []
  const checkedInternalTargets = new Set()

  try {
    for (const viewport of viewports) {
      const context = await browser.newContext({ viewport })
      const page = await context.newPage()
      page.on('pageerror', (error) => pageErrors.push(`${viewport.name}: ${error.name}`))

      for (const route of routes) {
        const response = await page.goto(new URL(route, base).href, {
          waitUntil: 'domcontentloaded',
          timeout: 30_000,
        })
        assert.equal(response.status(), 200, `${viewport.name} ${route}`)
        await page.waitForFunction(() => document.body?.innerText?.trim().length > 10, {
          timeout: 15_000,
        })
        const pageLinks = await page.locator('a').evaluateAll((links) =>
          links.map((link) => link.getAttribute('href')),
        )
        for (const href of pageLinks) {
          if (!href || !href.trim() || href.trim() === '#') {
            invalidLinks.push({ viewport: viewport.name, route, href })
            continue
          }
          let target
          try {
            target = new URL(href, page.url())
          } catch {
            invalidLinks.push({ viewport: viewport.name, route, href })
            continue
          }
          const targetKey = `${target.origin}${target.pathname}${target.search}`
          if (
            target.origin === new URL(base).origin &&
            !target.pathname.startsWith('/api/') &&
            !checkedInternalTargets.has(targetKey)
          ) {
            checkedInternalTargets.add(targetKey)
            const targetResponse = await page.request.get(target.href, { timeout: 15_000 })
            if (!targetResponse.ok()) {
              brokenInternalLinks.push({ viewport: viewport.name, route, href, status: targetResponse.status() })
            }
          }
        }
        if (route === '/') {
          await page.waitForSelector('.fixed.inset-0.z-50', {
            state: 'detached',
            timeout: 10_000,
          })
        }
        await page.evaluate(() => document.fonts.ready.then(() => true))
        await page.waitForTimeout(350)

        const layout = await page.evaluate(() => ({
          viewport: window.innerWidth,
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
          visibleTextLength: document.body.innerText.trim().length,
          mainCount: document.querySelectorAll('main').length,
        }))
        const accessibility = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()

        results.push({
          viewport: viewport.name,
          route,
          horizontalOverflow: Math.max(layout.document, layout.body) > layout.viewport,
          visibleTextLength: layout.visibleTextLength,
          mainCount: layout.mainCount,
          violations: accessibility.violations.map((violation) => ({
            id: violation.id,
            impact: violation.impact,
            nodes: violation.nodes.map((node) => ({
              target: node.target,
              summary: node.failureSummary,
            })),
          })),
        })

        if (route === '/' || route === '/services') {
          const filename = `sada-${route === '/' ? 'home' : 'services'}-${viewport.name}.png`
          await page.screenshot({ path: path.join(os.tmpdir(), filename), fullPage: false })
        }
      }

      if (viewport.name === 'mobile') {
        await page.goto(new URL('/', base).href, { waitUntil: 'domcontentloaded', timeout: 30_000 })
        const openMenu = page.getByRole('button', { name: 'فتح القائمة' })
        const menuToggle = page.locator('header button[aria-expanded]')
        await openMenu.click()
        assert.equal(await menuToggle.getAttribute('aria-expanded'), 'true', 'Mobile menu opens')

        await page.getByRole('button', { name: 'إغلاق القائمة' }).last().click()
        await page.waitForTimeout(350)
        assert.equal(await menuToggle.getAttribute('aria-expanded'), 'false', 'Mobile menu closes with its close button')

        await page.getByRole('button', { name: 'فتح القائمة' }).click()
        const mobileServicesLink = page.locator('div.fixed.z-50 a[href="/services"]')
        await mobileServicesLink.waitFor({ state: 'visible' })
        await mobileServicesLink.click()
        await page.waitForURL((url) => url.pathname === '/services', { timeout: 10_000 })
        assert.equal(await menuToggle.getAttribute('aria-expanded'), 'false', 'Mobile menu closes after navigation')
      }

      await context.close()
    }
  } finally {
    await browser.close()
  }

  const overflow = results.filter((result) => result.horizontalOverflow)
  const seriousViolations = results.flatMap((result) =>
    result.violations
      .filter((violation) => ['critical', 'serious'].includes(violation.impact))
      .map((violation) => ({ viewport: result.viewport, route: result.route, ...violation })),
  )

  console.log(JSON.stringify({
    pagesChecked: results.length,
    overflow,
    seriousViolations,
    moderateViolations: results.reduce(
      (total, result) => total + result.violations.filter((violation) => violation.impact === 'moderate').length,
      0,
    ),
    pageErrors,
    invalidLinks,
    brokenInternalLinks,
    screenshots: ['sada-home-mobile.png', 'sada-services-mobile.png', 'sada-home-desktop.png', 'sada-services-desktop.png'].map(
      (filename) => path.join(os.tmpdir(), filename),
    ),
  }, null, 2))

  assert.equal(overflow.length, 0, 'No horizontal overflow at tested viewport sizes')
  assert.equal(seriousViolations.length, 0, 'No critical or serious WCAG accessibility violations')
  assert.equal(pageErrors.length, 0, 'No client-side page exceptions')
  assert.equal(invalidLinks.length, 0, 'Rendered links have usable destinations')
  assert.equal(brokenInternalLinks.length, 0, 'Rendered internal links return successful responses')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
