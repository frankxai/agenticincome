import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

import { normalizeAnalyticsEvent } from '../lib/analytics.ts'
import {
  computeOrderSummary,
  createDefaultFunnelState,
  decideDownsell,
  decideOto1,
} from '../lib/checkout-adapter.ts'

test('regression: downsell accepted with abos-pack-bundle + claims-guard-pack must not double-count claims-guard-pack in bundleSavingsCents', () => {
  const base = createDefaultFunnelState(['abos-pack-bundle', 'claims-guard-pack'])
  const oto1Declined = decideOto1(base, 'declined')
  const downsellAccepted = decideDownsell(oto1Declined, 'accepted')

  const summary = computeOrderSummary(downsellAccepted)
  const claimsLine = summary.lineItems.find((item) => item.id === 'claims-guard-pack')
  assert.equal(claimsLine?.supersededBy, 'secrets-builder-essentials')
  assert.equal(claimsLine?.chargedCents, 0)
  assert.equal(summary.oneTimeSubtotalCents, 9900 + 7900)

  // claims-guard-pack ($39) was superseded once by secrets-builder-essentials ($79 vs $86 standalone = $7 saved),
  // not a second time by abos-pack-bundle.
  assert.equal(summary.bundleSavingsCents, 700)
})

test('regression: funnel client checkout_click analytics payloads must pass normalizeAnalyticsEvent allowlist', () => {
  const funnelFiles = [
    'components/FunnelFlowClient.tsx',
    'components/FunnelUpgradeClient.tsx',
    'components/FunnelFulfillmentClient.tsx',
  ]

  for (const relPath of funnelFiles) {
    const source = fs.readFileSync(path.join(process.cwd(), relPath), 'utf8')
    const calls = [...source.matchAll(/trackClientEvent\(\s*'([^']+)'\s*,\s*\{([\s\S]*?)\}\s*\)/g)]
    assert.ok(calls.length >= 1, `${relPath} should emit at least one analytics event`)

    for (const match of calls) {
      const eventName = match[1]
      const body = match[2]
      const payload = {
        event: eventName,
        path: '/funnel',
        ts: '2026-12-08T00:00:00.000Z',
      }
      for (const propMatch of body.matchAll(/\b(offer|source|state|href|tool)\s*:\s*(?:'([^']+)'|[\s\S]*?'([^']+)')/g)) {
        const key = propMatch[1]
        const value = propMatch[2] || propMatch[3]
        if (value) payload[key] = value
      }

      const normalized = normalizeAnalyticsEvent(payload)
      assert.ok(
        normalized !== null,
        `${relPath} emits invalid analytics payload for "${eventName}": ${JSON.stringify(payload)}`,
      )
    }
  }
})

test('regression: FunnelFlowClient must not attribute OTO1/Downsell-superseded add-ons to ABOS Pack Bundle', () => {
  const flowSource = fs.readFileSync(path.join(process.cwd(), 'components/FunnelFlowClient.tsx'), 'utf8')
  const abosNoticeIdx = flowSource.indexOf('Included automatically inside ABOS Pack Bundle')
  if (abosNoticeIdx !== -1) {
    const context = flowSource.slice(Math.max(0, abosNoticeIdx - 300), abosNoticeIdx + 120)
    assert.match(
      context,
      /supersededBy\s*===\s*'abos-pack-bundle'/,
      'ABOS Pack Bundle superseded notice must be conditioned on supersededBy === "abos-pack-bundle"',
    )
  }
})
