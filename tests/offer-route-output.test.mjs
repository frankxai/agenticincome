import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { normalizeAnalyticsEvent, offerIndexTracking, toVercelEventProperties } from '../lib/analytics.ts'

const index = readFileSync('app/offers/page.tsx', 'utf8')

test('offer index sends valid first-party events for both non-checkout links', () => {
  assert.match(index, /<TrackedLink[^>]*\{\.\.\.offerIndexTracking\(isScoped, offer\.slug\)\}/)
  for (const [scoped, slug, event, properties] of [
    [true, 'implementation-sprint', 'implementation_request_clicked', { source: 'offers-index' }],
    [false, 'blueprint', 'owned_offer_clicked', { source: 'offers-index', tool: 'blueprint' }],
  ]) {
    const link = offerIndexTracking(scoped, slug)
    const input = {
      event: link.event, ...link.payload,
      path: '/offers', href: '/offers/' + slug, ts: '2026-12-16T12:00:00.000Z',
    }
    assert.equal(link.event, event)
    assert.deepEqual(normalizeAnalyticsEvent(input), input)
    assert.deepEqual(toVercelEventProperties(input), properties)
    if (scoped) assert.equal(normalizeAnalyticsEvent({ ...input, tool: slug }), null)
  }
})

test('offer link API rejects the old payload and recovers after a delivery outage', async (t) => {
  await import('./support/alias.mjs')
  const { POST } = await import('../app/api/analytics/route.ts')
  const delivered = []
  const endpoint = 'https://analytics.invalid/events'
  const previous = process.env.ANALYTICS_WEBHOOK_URL
  t.after(() => {
    if (previous === undefined) delete process.env.ANALYTICS_WEBHOOK_URL
    else process.env.ANALYTICS_WEBHOOK_URL = previous
  })
  let available = false
  const send = t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url !== endpoint || !available) throw new Error('offline')
    delivered.push(JSON.parse(init.body))
    return new Response(null, { status: 204 })
  })
  process.env.ANALYTICS_WEBHOOK_URL = endpoint
  const post = (body) => POST(new Request('http://localhost/api/analytics', {
    method: 'POST',
    headers: { origin: 'http://localhost', 'content-type': 'application/json', 'x-forwarded-for': '127.0.0.1' },
    body: JSON.stringify(body),
  }))
  const scoped = offerIndexTracking(true, 'implementation-sprint')
  const enquiry = { event: scoped.event, ...scoped.payload, path: '/offers', href: '/offers/implementation-sprint' }
  const rejected = await post({ ...enquiry, tool: 'implementation-sprint' })
  assert.equal(rejected.status, 400)
  assert.equal((await rejected.json()).error, 'invalid_event')
  assert.equal(send.mock.callCount(), 0)
  assert.equal((await post(enquiry)).status, 503)
  available = true
  assert.equal((await post(enquiry)).status, 200)
  assert.deepEqual(delivered, [{ ...enquiry, site: 'agenticincome.ai' }])
})

const detail = readFileSync('app/offers/[slug]/page.tsx', 'utf8')
const kit = readFileSync('app/delivery/starter-kit/page.tsx', 'utf8')

test('closed offers lead to the real free file without a payment or intake request', () => {
  assert.match(detail, /const previewOnly = !isFree && !isScoped && !anyLiveCheckout/)
  const primary = detail.split('{previewOnly ? (')[1].split(') : isScoped')[0]
  assert.match(primary, /href="\/delivery\/starter-kit"/)
  assert.match(primary, /event="unpaid_route_clicked"/)
  assert.doesNotMatch(primary, /CheckoutLink|EmailCapture|checkout_click/)
  const file = kit.match(/href="(\/downloads\/[^"]+\.md)"/)[1]
  assert.match(readFileSync('public' + file, 'utf8'), /# Agentic Income Starter Kit/)
  assert.match(kit, /starter-download/)
})

test('service enquiry works independently of intake availability', () => {
  assert.match(detail, /href="#request-access" event="implementation_request_clicked"/)
  assert.match(detail, /href="https:\/\/www\.frankx\.ai\/work-with-me"/)
})
