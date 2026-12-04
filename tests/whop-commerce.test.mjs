import assert from 'node:assert/strict'
import { createHmac, randomBytes } from 'node:crypto'
import test from 'node:test'

import { formatCatalogPrice } from '../lib/polar.ts'
import { verifyWhopWebhookSignature, whopPathReady } from '../lib/whop.ts'

function withEnv(vars, fn) {
  const prev = {}
  for (const k of Object.keys(vars)) {
    prev[k] = process.env[k]
    if (vars[k] === undefined) delete process.env[k]
    else process.env[k] = vars[k]
  }
  try {
    return fn()
  } finally {
    for (const k of Object.keys(vars)) {
      if (prev[k] === undefined) delete process.env[k]
      else process.env[k] = prev[k]
    }
  }
}

test('formatCatalogPrice renders USD, EUR, intervals, and Free cleanly', () => {
  assert.equal(formatCatalogPrice({ price_cents: 0, currency: 'USD', interval: null }), 'Free')
  assert.equal(formatCatalogPrice({ price_cents: 6700, currency: 'USD', interval: null }), '$67')
  assert.equal(formatCatalogPrice({ price_cents: 14900, currency: 'EUR', interval: null }), '€149')
  assert.equal(formatCatalogPrice({ price_cents: 1900, currency: 'USD', interval: 'month' }), '$19/month')
})

test('whopPathReady fails closed unless CHECKOUT_RELEASE=live and URL is valid https', () => {
  withEnv(
    {
      AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL: 'https://whop.com/checkout/plan_test',
      CHECKOUT_RELEASE: undefined,
      POLAR_SERVER: undefined,
    },
    () => {
      const closed = whopPathReady('blueprint')
      assert.equal(closed.ready, false)
      assert.equal(closed.reason, 'checkout_unreleased')
    },
  )

  withEnv(
    {
      AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL: 'http://whop.com/insecure',
      CHECKOUT_RELEASE: 'live',
      POLAR_SERVER: undefined,
    },
    () => {
      const insecure = whopPathReady('blueprint')
      assert.equal(insecure.ready, false)
      assert.equal(insecure.reason, 'checkout_unconfigured')
    },
  )

  withEnv(
    {
      AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL: 'https://whop.com/checkout/plan_test',
      CHECKOUT_RELEASE: 'live',
      POLAR_SERVER: undefined,
    },
    () => {
      const live = whopPathReady('blueprint')
      assert.equal(live.ready, true)
      assert.equal(live.url, 'https://whop.com/checkout/plan_test')
    },
  )
})

test('verifyWhopWebhookSignature validates Standard Webhooks HMAC and rejects tampering/replay', () => {
  const keyBytes = randomBytes(32)
  const secret = `whsec_${keyBytes.toString('base64')}`
  const body = JSON.stringify({ type: 'payment.succeeded', data: { id: 'pay_123' } })
  const msgId = 'msg_test_001'
  const ts = 1_796_000_000
  const sig = createHmac('sha256', keyBytes).update(`${msgId}.${ts}.${body}`, 'utf8').digest('base64')

  const okHeaders = new Headers({
    'webhook-id': msgId,
    'webhook-timestamp': String(ts),
    'webhook-signature': `v1,${sig}`,
  })

  const valid = verifyWhopWebhookSignature(body, okHeaders, secret, ts + 30)
  assert.equal(valid.ok, true)

  const tampered = verifyWhopWebhookSignature(`${body} `, okHeaders, secret, ts + 30)
  assert.equal(tampered.ok, false)
  assert.equal(tampered.reason, 'invalid_signature')

  const stale = verifyWhopWebhookSignature(body, okHeaders, secret, ts + 600)
  assert.equal(stale.ok, false)
  assert.equal(stale.reason, 'stale_timestamp')

  const missingSecret = verifyWhopWebhookSignature(body, okHeaders, '', ts + 30)
  assert.equal(missingSecret.ok, false)
  assert.equal(missingSecret.reason, 'missing_secret')
})
