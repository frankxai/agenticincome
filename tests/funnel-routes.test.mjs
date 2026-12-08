import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

import { offers } from '../lib/offers.ts'
import { site } from '../lib/site.ts'

const ROOT = process.cwd()
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8')

const BANNED_PROMISE_PHRASES =
  /(?<!than )guaranteed? (income|earnings|returns|results|revenue)|passive income|autopilot|make \$|earn \$|get rich|effortless|5[\u2013-]20[x\u00d7]|10x|100x|fortune 500|run without you/i

const BANNED_INTERNAL_JARGON =
  /\b(harness|operators?|queue|swarm|internal tier|environment|coordinated|coordination)\b/i

const PRIVATE_OR_LOCAL_PATHS =
  /C:\\Users\\|file:\/\/|github\.com\/frankxai\/agenticincome(?!-skills)|github\.com\/frankxai\/agenticpassiveincome/i

const ALLOWED_FUNNEL_EVENTS = new Set(['offer_view', 'checkout_click', 'delivery_view'])

const NEW_ROUTE_PAGES = [
  'app/secrets/page.tsx',
  'app/funnel/page.tsx',
  'app/funnel/upgrade/page.tsx',
  'app/funnel/fulfillment/page.tsx',
  'app/catalog/page.tsx',
]

const NEW_CLIENT_COMPONENTS = [
  'components/FunnelFlowClient.tsx',
  'components/FunnelUpgradeClient.tsx',
  'components/FunnelFulfillmentClient.tsx',
  'components/CatalogExplorerClient.tsx',
]

test('all 5 funnel and catalog route pages exist with expected metadata and robots directives', () => {
  for (const rel of NEW_ROUTE_PAGES) {
    assert.ok(existsSync(path.join(ROOT, rel)), `missing route page ${rel}`)
  }

  const secrets = read('app/secrets/page.tsx')
  assert.match(secrets, /canonical:\s*['"]\/secrets['"]/)

  const funnel = read('app/funnel/page.tsx')
  assert.match(funnel, /canonical:\s*['"]\/funnel['"]/)

  const catalog = read('app/catalog/page.tsx')
  assert.match(catalog, /canonical:\s*['"]\/catalog['"]/)

  const upgrade = read('app/funnel/upgrade/page.tsx')
  assert.match(upgrade, /robots:\s*\{\s*index:\s*false,\s*follow:\s*false\s*\}/)

  const fulfillment = read('app/funnel/fulfillment/page.tsx')
  assert.match(fulfillment, /robots:\s*\{\s*index:\s*false,\s*follow:\s*false\s*\}/)
})

test('all pages using useSearchParams client components wrap them in Suspense', () => {
  const suspensePages = [
    ['app/funnel/page.tsx', 'FunnelFlowClient'],
    ['app/funnel/upgrade/page.tsx', 'FunnelUpgradeClient'],
    ['app/funnel/fulfillment/page.tsx', 'FunnelFulfillmentClient'],
    ['app/catalog/page.tsx', 'CatalogExplorerClient'],
  ]

  for (const [pageRel, componentName] of suspensePages) {
    const src = read(pageRel)
    assert.match(src, /<Suspense\b/, `${pageRel} must wrap ${componentName} in <Suspense>`)
    assert.match(src, new RegExp(`<${componentName}\\s*\\/>`), `${pageRel} must render <${componentName} />`)
  }
})

test('sitemap includes /secrets, /funnel, /catalog and omits /funnel/upgrade and /funnel/fulfillment', () => {
  const sitemapSrc = read('app/sitemap.ts')
  for (const included of ['/secrets', '/funnel', '/catalog']) {
    assert.match(sitemapSrc, new RegExp(`['"]${included.replace('/', '\\/')}['"]`), `sitemap.ts must include ${included}`)
  }
  for (const omitted of ['/funnel/upgrade', '/funnel/fulfillment']) {
    assert.doesNotMatch(sitemapSrc, new RegExp(`['"]${omitted.replace('/', '\\/')}['"]`), `sitemap.ts must omit ${omitted}`)
  }
})

test('site navigation, responsive lg: header breakpoint, 44px touch targets, and footer links are intact', () => {
  const navHrefs = site.nav.map((item) => item.href)
  for (const required of ['/secrets', '/funnel', '/catalog', '/mcp', '/build', '/operate', '/proof', '/offers', '/trust', '/pack']) {
    assert.ok(navHrefs.includes(required), `site.nav must include ${required}`)
  }

  const navSrc = read('components/Nav.tsx')
  assert.match(navSrc, /lg:flex/, 'Nav desktop row must use lg:flex so 10 items do not crowd 640px-1023px')
  assert.match(navSrc, /lg:hidden/, 'Nav mobile/tablet bar must use lg:hidden')
  assert.match(navSrc, /min-h-\[44px\]/, 'Nav links must enforce >=44px touch targets')

  const footerSrc = read('components/Footer.tsx')
  for (const href of ['/secrets', '/funnel', '/catalog', '/privacy']) {
    assert.match(footerSrc, new RegExp(`href=["']${href.replace('/', '\\/')}["']`), `Footer must link to ${href}`)
  }
})

test('homepage and /offers preserve protected surfaces while bridging to /secrets, /funnel, and /catalog', () => {
  const homeSrc = read('app/page.tsx')
  assert.match(homeSrc, /<AgentWorkflowProof\s*\/>/)
  assert.match(homeSrc, /<HomeWaitlist\s*\/>/)
  for (const href of ['/secrets', '/funnel', '/catalog']) {
    assert.match(homeSrc, new RegExp(`href=["']${href.replace('/', '\\/')}["']`), `app/page.tsx must bridge to ${href}`)
  }

  const offersPageSrc = read('app/offers/page.tsx')
  assert.equal(offers.length, 8, 'all 8 existing offers must remain intact')
  assert.match(offersPageSrc, /<OperatorFitCheck\s*\/>/)
  assert.equal(offersPageSrc.includes('\u2014'), false, 'app/offers/page.tsx must contain zero em-dashes')
  for (const href of ['/secrets', '/funnel', '/catalog']) {
    assert.match(offersPageSrc, new RegExp(`href=["']${href.replace('/', '\\/')}["']`), `app/offers/page.tsx must link to ${href}`)
  }
})

test('new funnel pages and client components enforce copy, safety, billing, and analytics boundaries', () => {
  const files = [...NEW_ROUTE_PAGES, ...NEW_CLIENT_COMPONENTS]

  for (const rel of files) {
    const src = read(rel)
    assert.equal(src.includes('\u2014'), false, `${rel} must contain zero em-dashes`)
    assert.doesNotMatch(src, BANNED_PROMISE_PHRASES, `${rel} must contain zero income promises or hype multiples`)
    assert.doesNotMatch(src, BANNED_INTERNAL_JARGON, `${rel} must contain zero internal orchestration jargon`)
    assert.doesNotMatch(src, PRIVATE_OR_LOCAL_PATHS, `${rel} must contain zero local paths or private repo URLs`)
    assert.doesNotMatch(
      src,
      /process\.env\.(POLAR_ACCESS_TOKEN|STRIPE_SECRET_KEY|PAYMENT_WEBHOOK_SECRET|CHECKOUT_RELEASE)/,
      `${rel} must never read payment secrets from process.env`,
    )
    assert.doesNotMatch(
      src,
      /\bfetch\s*\(\s*['"`]https?:\/\/[^'"`]*(polar|stripe)/i,
      `${rel} must never call external payment provider APIs`,
    )

    for (const [, eventName] of src.matchAll(/trackClientEvent\(\s*['"]([^'"]+)['"]/g)) {
      assert.ok(
        ALLOWED_FUNNEL_EVENTS.has(eventName),
        `${rel} emits unexpected analytics event "${eventName}"`,
      )
    }
  }
})
