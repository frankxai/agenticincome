import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const root = process.cwd()
const read = (rel) => readFileSync(path.join(root, rel), 'utf8')
const hrefsIn = (source) => [...source.matchAll(/href="([^"]+)"/g)].map((match) => match[1])
const hostsIn = (hrefs) =>
  hrefs.flatMap((href) => {
    try {
      return [new URL(href).host]
    } catch {
      return []
    }
  })

test('terms and refund pages state publisher identity and the 30-day refund policy', () => {
  const pages = [
    ['app/terms/page.tsx', read('app/terms/page.tsx')],
    ['app/refund/page.tsx', read('app/refund/page.tsx')],
  ]

  for (const [file, source] of pages) {
    assert.ok(source.includes('Frank Riemer'), `${file}: publisher name missing`)
    assert.ok(source.includes('Starlight Intelligence'), `${file}: publisher business missing`)
    assert.ok(source.includes('Dutch eenmanszaak'), `${file}: legal form missing`)
    const imprintHref = 'https://www.frankx.ai/legal/imprint'
    assert.ok(
      hrefsIn(source).some((href) => href === imprintHref),
      `${file}: business imprint link missing`,
    )
    assert.ok(source.includes('frank@frankx.ai'), `${file}: support email missing`)
    assert.ok(source.includes('Polar.sh'), `${file}: merchant of record missing`)
    assert.equal(source.includes('\u2014'), false, `${file}: contains a forbidden em-dash`)
  }

  const terms = read('app/terms/page.tsx')
  const refund = read('app/refund/page.tsx')
  assert.ok(terms.includes("alternates: { canonical: '/terms' }"), 'terms canonical metadata missing')
  assert.ok(refund.includes("alternates: { canonical: '/refund' }"), 'refund canonical metadata missing')
  assert.ok(refund.includes('30-day no-questions refund'), 'refund page must state the 30-day no-questions policy')
  assert.equal(
    hostsIn(hrefsIn(refund)).some((host) => host === 'github.com'),
    false,
    'refund page should not link source repos',
  )
})

test('refund policy is one number across catalog, trust page, and offer copy', () => {
  const catalog = JSON.parse(read('products/catalog.json'))
  assert.match(catalog.refund_policy, /30-day no-questions refund/)

  const trust = read('lib/trust.ts')
  assert.match(trust, /30-day no-questions refund/, 'trust page refund row must state the 30-day policy')
  assert.equal(/7-day/i.test(trust), false, 'lib/trust.ts must not advertise a 7-day window against the 30-day policy')

  const offers = read('lib/offers.ts')
  assert.equal(/7-day/i.test(offers), false, 'offer copy must not advertise a 7-day window against the 30-day policy')
  const thirtyDayMentions = [...offers.matchAll(/30-day no-questions/g)].length
  assert.ok(thirtyDayMentions >= 5, `expected the 30-day no-questions policy on paid offers, found ${thirtyDayMentions}`)
})

test('terms and refund routes are discoverable from the footer, offer pages, and sitemap', () => {
  assert.ok(existsSync(path.join(root, 'app/terms/page.tsx')), 'app/terms/page.tsx missing')
  assert.ok(existsSync(path.join(root, 'app/refund/page.tsx')), 'app/refund/page.tsx missing')

  const footer = read('components/Footer.tsx')
  assert.ok(footer.includes('href="/terms"'), 'footer must link /terms')
  assert.ok(footer.includes('href="/refund"'), 'footer must link /refund')

  const offerPage = read('app/offers/[slug]/page.tsx')
  assert.ok(offerPage.includes('href="/terms"'), 'offer pages must link /terms')
  assert.ok(offerPage.includes('href="/refund"'), 'offer pages must link /refund')

  const sitemap = read('app/sitemap.ts')
  assert.ok(sitemap.includes("'/terms'"), 'sitemap must list /terms')
  assert.ok(sitemap.includes("'/refund'"), 'sitemap must list /refund')
})
