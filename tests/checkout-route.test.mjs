import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, test } from 'node:test'
import './support/alias.mjs'

import { hasCheckoutRailConflict, isCheckoutLive } from '../lib/polar.ts'
import { getLaunchReadiness } from '../lib/readiness.ts'
import { whopPathReady } from '../lib/whop.ts'
import { getOffer } from '../lib/offers.ts'

const { GET, POST } = await import('../app/api/checkout/route.ts')

const ENV_KEYS = [
  'CHECKOUT_RELEASE',
  'POLAR_ACCESS_TOKEN',
  'POLAR_SERVER',
  'POLAR_SUCCESS_URL',
  'POLAR_PRODUCT_ID_BLUEPRINT',
  'POLAR_PRODUCT_ID_PRIVATE_INTEL',
  'POLAR_PRODUCT_ID_AGENT_TEAM_PRO',
  'POLAR_PRODUCT_ID_CLAIMS_GUARD_PACK',
  'POLAR_PRODUCT_ID_ABOS_PACK_BUNDLE',
  'POLAR_PRODUCT_ID_VIBE_OS_PACK',
  'AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL',
  'AGENTIC_INCOME_PRIVATE_INTEL_CHECKOUT_URL',
  'AGENTIC_INCOME_AGENT_TEAM_PRO_CHECKOUT_URL',
  'AGENTIC_INCOME_CLAIMS_GUARD_PACK_CHECKOUT_URL',
  'AGENTIC_INCOME_ABOS_PACK_BUNDLE_CHECKOUT_URL',
  'AGENTIC_INCOME_VIBE_OS_PACK_CHECKOUT_URL',
  'ANALYTICS_WEBHOOK_URL',
]

const savedEnv = {}
const realFetch = globalThis.fetch
let calls = []
let fetchReply = () => new Response('{}', { status: 500 })

beforeEach(() => {
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key]
    delete process.env[key]
  }
  calls = []
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init })
    return fetchReply(String(url), init)
  }
})

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) delete process.env[key]
    else process.env[key] = savedEnv[key]
  }
  globalThis.fetch = realFetch
})

let ipSeed = 10
function postCheckout(productId) {
  ipSeed += 1
  return POST(
    new Request('https://agenticincome.ai/api/checkout', {
      method: 'POST',
      headers: {
        origin: 'https://agenticincome.ai',
        'content-type': 'application/json',
        'x-forwarded-for': `198.51.100.${(ipSeed % 240) + 1}`,
      },
      body: JSON.stringify({ productId }),
    }),
  )
}

function setPolarCredentials() {
  process.env.POLAR_ACCESS_TOKEN = 'polar_oat_secret_value_do_not_leak'
  process.env.POLAR_PRODUCT_ID_BLUEPRINT = 'prod_polar_blueprint_secret_id'
  process.env.POLAR_SUCCESS_URL = 'https://agenticincome.ai'
}

test('POST /api/checkout emits structured missingEnv (names only) and railStatus when unconfigured', async () => {
  const res = await postCheckout('blueprint')
  assert.equal(res.status, 503)
  const body = await res.json()

  assert.equal(body.ok, false)
  assert.equal(body.reason, 'checkout_unconfigured')
  assert.equal(body.productId, 'blueprint')
  assert.ok(Array.isArray(body.missingEnv))
  assert.deepEqual(body.missingEnv, [
    'POLAR_ACCESS_TOKEN',
    'POLAR_PRODUCT_ID_BLUEPRINT',
    'POLAR_SUCCESS_URL',
    'CHECKOUT_RELEASE',
    'AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL',
  ])
  assert.deepEqual(body.railStatus, {
    polar: 'unconfigured',
    whop: 'unconfigured',
    activeRail: 'none',
    release: 'closed',
  })
  assert.equal(calls.length, 0)
})

test('POST /api/checkout refuses with 503 when Whop URL is set without CHECKOUT_RELEASE=live', async () => {
  const secretWhopUrl = 'https://whop.com/checkout/plan_secret_should_not_leak'
  process.env.AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL = secretWhopUrl

  for (const release of [undefined, 'sandbox', 'true', 'draft']) {
    if (release === undefined) delete process.env.CHECKOUT_RELEASE
    else process.env.CHECKOUT_RELEASE = release

    const res = await postCheckout('blueprint')
    assert.equal(res.status, 503)
    const body = await res.json()
    assert.equal(body.ok, false)
    assert.equal(body.reason, 'checkout_unreleased')
    assert.ok(body.missingEnv.includes('CHECKOUT_RELEASE'))
    assert.equal(body.railStatus.whop, 'unreleased')
    assert.equal(body.railStatus.activeRail, 'none')
    assert.equal(JSON.stringify(body).includes(secretWhopUrl), false, 'must never leak env values')
  }
  assert.equal(calls.length, 0)
})

test('POST /api/checkout ignores non-https Whop URLs even when CHECKOUT_RELEASE=live', async () => {
  process.env.AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL = 'http://whop.com/checkout/plan_insecure'
  process.env.CHECKOUT_RELEASE = 'live'

  const res = await postCheckout('blueprint')
  assert.equal(res.status, 503)
  const body = await res.json()
  assert.equal(body.reason, 'checkout_unconfigured')
  assert.ok(body.missingEnv.includes('AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL'))
  assert.equal(body.railStatus.whop, 'unconfigured')
})

test('POST /api/checkout resolves Whop Path A when Polar is unconfigured and CHECKOUT_RELEASE=live', async () => {
  const whopUrl = 'https://whop.com/checkout/plan_XWjEbN6Sobqwo'
  process.env.AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL = whopUrl
  process.env.CHECKOUT_RELEASE = 'live'

  assert.equal(whopPathReady('blueprint').ready, true)
  assert.equal(hasCheckoutRailConflict('blueprint'), false)

  const res = await postCheckout('blueprint')
  assert.equal(res.status, 200)
  assert.match(res.headers.get('cache-control') ?? '', /no-store/)
  assert.deepEqual(await res.json(), {
    ok: true,
    provider: 'whop',
    productId: 'blueprint',
    url: whopUrl,
  })
  assert.equal(calls.length, 0)

  const getRes = await GET(new Request('https://agenticincome.ai/api/checkout?offer=blueprint&utm_source=pack'))
  assert.equal(getRes.status, 302)
  assert.equal(getRes.headers.get('location'), `${whopUrl}?utm_source=pack`)
})

test('single-rail mutual exclusion fails closed (503 checkout_rail_conflict, isCheckoutLive === false) when both Polar and Whop Path A are configured', async () => {
  setPolarCredentials()
  process.env.AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL = 'https://whop.com/checkout/plan_conflict'
  process.env.CHECKOUT_RELEASE = 'live'

  assert.equal(hasCheckoutRailConflict('blueprint'), true)
  assert.equal(isCheckoutLive('blueprint'), false)

  const postRes = await postCheckout('blueprint')
  assert.equal(postRes.status, 503)
  const body = await postRes.json()
  assert.equal(body.ok, false)
  assert.equal(body.reason, 'checkout_rail_conflict')
  assert.deepEqual(body.missingEnv, [])
  assert.deepEqual(body.railStatus, {
    polar: 'configured',
    whop: 'configured',
    activeRail: 'conflict',
    release: 'live',
  })
  assert.equal(JSON.stringify(body).includes('polar_oat_secret'), false)
  assert.equal(JSON.stringify(body).includes('plan_conflict'), false)

  const getRes = await GET(new Request('https://agenticincome.ai/api/checkout?offer=blueprint&ref=conflict'))
  assert.equal(getRes.status, 302)
  const location = new URL(getRes.headers.get('location'))
  assert.equal(location.pathname, '/offers/blueprint')
  assert.equal(location.hash, '#request-access')
  assert.equal(calls.length, 0)
})

test('POST /api/checkout keeps Polar 200 response shape and never emits Polar secret values on 503', async () => {
  setPolarCredentials()
  const resUnreleased = await postCheckout('blueprint')
  assert.equal(resUnreleased.status, 503)
  const unreleasedBody = await resUnreleased.json()
  assert.equal(unreleasedBody.reason, 'checkout_unreleased')
  assert.deepEqual(unreleasedBody.missingEnv, ['CHECKOUT_RELEASE'])
  assert.equal(JSON.stringify(unreleasedBody).includes('polar_oat_secret'), false)
  assert.equal(JSON.stringify(unreleasedBody).includes('prod_polar_blueprint_secret_id'), false)

  process.env.CHECKOUT_RELEASE = 'live'
  fetchReply = () => Response.json({ url: 'https://buy.polar.sh/polar_c_live_ok' })
  const resOk = await postCheckout('blueprint')
  assert.equal(resOk.status, 200)
  assert.deepEqual(await resOk.json(), {
    ok: true,
    productId: 'blueprint',
    url: 'https://buy.polar.sh/polar_c_live_ok',
  })
})

test('catalog-gated SKUs stay 503 checkout_gated with railStatus even when Whop URL + CHECKOUT_RELEASE=live are set', async () => {
  process.env.AGENTIC_INCOME_PRIVATE_INTEL_CHECKOUT_URL = 'https://whop.com/checkout/plan_gated'
  process.env.CHECKOUT_RELEASE = 'live'

  const res = await postCheckout('private-intel')
  assert.equal(res.status, 503)
  const body = await res.json()
  assert.equal(body.reason, 'checkout_gated')
  assert.deepEqual(body.missingEnv, [])
  assert.equal(body.railStatus.whop, 'gated')
  assert.equal(body.railStatus.activeRail, 'none')
})

test('offer detail and offers index render offer.checkout.buyLabel ?? offer.cta when anyLiveCheckout is true and fail closed on conflict', () => {
  const detailSrc = readFileSync(new URL('../app/offers/[slug]/page.tsx', import.meta.url), 'utf8')
  const indexSrc = readFileSync(new URL('../app/offers/page.tsx', import.meta.url), 'utf8')
  const blueprintOffer = getOffer('blueprint')
  assert.equal(blueprintOffer?.checkout.buyLabel, 'Get the Blueprint')

  assert.match(detailSrc, /hasCheckoutRailConflict\(offer\.slug\)/)
  assert.match(detailSrc, /anyLiveCheckout\s*\?\s*\(offer\.checkout\.buyLabel\s*\?\?\s*offer\.cta\)/)
  assert.match(indexSrc, /hasCheckoutRailConflict\(offer\.slug\)/)
  assert.match(indexSrc, /checkoutReady\s*\?\s*\(offer\.checkout\.buyLabel\s*\?\?\s*offer\.cta\)/)
})

test('getLaunchReadiness fails closed on dual-rail conflict and reports Whop vs Polar rail cleanly', () => {
  process.env.SUBSCRIBE_WEBHOOK_URL = 'https://hooks.example/subscribe'
  process.env.ANALYTICS_WEBHOOK_URL = 'https://hooks.example/analytics'
  process.env.CHECKOUT_RELEASE = 'live'

  // Dual-rail conflict -> configured: false, fullLaunchReady: false
  setPolarCredentials()
  process.env.AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL = 'https://whop.com/checkout/plan_conflict_readiness'
  const conflictReadiness = getLaunchReadiness()
  const conflictItem = conflictReadiness.items.find((item) => item.id === 'blueprint_checkout')
  assert.equal(conflictItem?.configured, false)
  assert.match(conflictItem?.detail ?? '', /Dual-rail conflict/i)
  assert.equal(conflictReadiness.fullLaunchReady, false)

  // Whop Path A only -> configured: true, fullLaunchReady: true
  delete process.env.POLAR_ACCESS_TOKEN
  delete process.env.POLAR_PRODUCT_ID_BLUEPRINT
  delete process.env.POLAR_SUCCESS_URL
  const whopReadiness = getLaunchReadiness()
  const whopItem = whopReadiness.items.find((item) => item.id === 'blueprint_checkout')
  assert.equal(whopItem?.configured, true)
  assert.match(whopItem?.detail ?? '', /Whop checkout/i)
  assert.equal(whopReadiness.fullLaunchReady, true)

  // Polar only -> configured: true, fullLaunchReady: true
  delete process.env.AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL
  setPolarCredentials()
  const polarReadiness = getLaunchReadiness()
  const polarItem = polarReadiness.items.find((item) => item.id === 'blueprint_checkout')
  assert.equal(polarItem?.configured, true)
  assert.match(polarItem?.detail ?? '', /Polar checkout/i)
  assert.equal(polarReadiness.fullLaunchReady, true)
})
