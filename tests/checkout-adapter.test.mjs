import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'

import {
  DEFAULT_CREATED_AT_ISO,
  applyOrderBump,
  buildCheckoutManifest,
  computeOrderSummary,
  createDefaultFunnelState,
  decideDownsell,
  decideOto1,
  decodeFunnelState,
  encodeFunnelState,
  normalizeFunnelState,
  setAddons,
  setSprintInterest,
  toggleAddon,
  toggleContinuity,
} from '../lib/checkout-adapter.ts'

const BILLING_ENV_KEYS = [
  'CHECKOUT_RELEASE',
  'POLAR_ACCESS_TOKEN',
  'POLAR_PRODUCT_ID_BLUEPRINT',
  'STRIPE_SECRET_KEY',
  'PAYMENT_WEBHOOK_SECRET',
]

const savedEnv = {}
const realFetch = globalThis.fetch
let fetchCalls = 0

beforeEach(() => {
  for (const key of BILLING_ENV_KEYS) {
    savedEnv[key] = process.env[key]
    delete process.env[key]
  }
  fetchCalls = 0
  globalThis.fetch = async () => {
    fetchCalls += 1
    throw new Error('Network call attempted inside ready-to-connect checkout adapter')
  }
})

afterEach(() => {
  for (const key of BILLING_ENV_KEYS) {
    if (savedEnv[key] === undefined) delete process.env[key]
    else process.env[key] = savedEnv[key]
  }
  globalThis.fetch = realFetch
})

test('checkout adapter operates pure, offline, and strictly ready_to_connect with zero live charges', () => {
  const state = decideOto1(applyOrderBump(createDefaultFunnelState(['vibe-os-pack']), true), 'accepted')
  const manifest = buildCheckoutManifest(state)

  assert.equal(fetchCalls, 0)
  assert.equal(manifest.providerStatus, 'ready_to_connect')
  assert.deepEqual(manifest.supportedProviders, ['polar.sh', 'stripe-managed-payments'])
  assert.equal(manifest.liveChargesExecuted, false)
  assert.equal(manifest.createdAtIso, DEFAULT_CREATED_AT_ISO)

  const manifestRepeat = buildCheckoutManifest(state)
  assert.deepEqual(manifestRepeat, manifest, 'buildCheckoutManifest must be deterministic')

  const customTs = '2026-12-08T12:34:56.000Z'
  assert.equal(buildCheckoutManifest(state, customTs).createdAtIso, customTs)
})

test('OTO 1 and Downsell state machine enforces strict mutual exclusion', () => {
  const initial = createDefaultFunnelState()
  assert.equal(initial.oto1Decision, 'pending')
  assert.equal(initial.downsellDecision, 'not_shown')

  // Guard: decideDownsell must be ignored / forced not_shown while OTO 1 is pending
  const downsellWhilePending = decideDownsell(initial, 'accepted')
  assert.equal(downsellWhilePending.oto1Decision, 'pending')
  assert.equal(downsellWhilePending.downsellDecision, 'not_shown')

  // Accepting OTO 1 keeps downsellDecision forced to not_shown even if decideDownsell is attempted
  const otoAccepted = decideOto1(initial, 'accepted')
  assert.equal(otoAccepted.oto1Decision, 'accepted')
  assert.equal(otoAccepted.downsellDecision, 'not_shown')
  const downsellWhileAccepted = decideDownsell(otoAccepted, 'accepted')
  assert.equal(downsellWhileAccepted.downsellDecision, 'not_shown')

  // Declining OTO 1 unlocks downsell as pending, then allows accepting/declining
  const otoDeclined = decideOto1(initial, 'declined')
  assert.equal(otoDeclined.oto1Decision, 'declined')
  assert.equal(otoDeclined.downsellDecision, 'pending')

  const downsellAccepted = decideDownsell(otoDeclined, 'accepted')
  assert.equal(downsellAccepted.oto1Decision, 'declined')
  assert.equal(downsellAccepted.downsellDecision, 'accepted')

  // Switching back to OTO 1 accepted clears downsell acceptance immediately
  const switchedToOto1 = decideOto1(downsellAccepted, 'accepted')
  assert.equal(switchedToOto1.oto1Decision, 'accepted')
  assert.equal(switchedToOto1.downsellDecision, 'not_shown')

  // Direct normalizeFunnelState call cannot smuggle both accepted
  const forged = normalizeFunnelState({
    oto1Decision: 'accepted',
    downsellDecision: 'accepted',
  })
  assert.equal(forged.oto1Decision, 'accepted')
  assert.equal(forged.downsellDecision, 'not_shown')
})

test('addonIds are strictly filtered to valid skill_addon IDs and deduplicated', () => {
  const fromDefault = createDefaultFunnelState([
    'claims-guard-pack',
    'claims-guard-pack',
    'agentic-income-secrets',
    'secrets-operating-suite',
    'nonexistent-pack',
    'vibe-os-pack',
  ])
  assert.deepEqual(fromDefault.addonIds, ['claims-guard-pack', 'vibe-os-pack'])

  const afterInvalidToggle = toggleAddon(fromDefault, 'blueprint')
  assert.deepEqual(afterInvalidToggle.addonIds, ['claims-guard-pack', 'vibe-os-pack'])

  const afterRemove = toggleAddon(fromDefault, 'claims-guard-pack')
  assert.deepEqual(afterRemove.addonIds, ['vibe-os-pack'])

  const afterSet = setAddons(afterRemove, [
    'mcp-monetization-skill-pack',
    'mcp-monetization-skill-pack',
    '__proto__',
    'funnel-architecture-skill-pack',
  ])
  assert.deepEqual(afterSet.addonIds, ['mcp-monetization-skill-pack', 'funnel-architecture-skill-pack'])
})

test('encodeFunnelState and decodeFunnelState harden against malformed or tampered ?order= tokens', () => {
  const base = createDefaultFunnelState(['vibe-os-pack', 'mcp-monetization-skill-pack'])
  const full = setSprintInterest(
    toggleContinuity(decideDownsell(decideOto1(applyOrderBump(base, true), 'declined'), 'accepted'), true),
    true,
  )

  const token = encodeFunnelState(full)
  assert.match(token, /^[A-Za-z0-9_-]+$/)
  assert.deepEqual(decodeFunnelState(token), full)

  const fallback = createDefaultFunnelState()
  const badTokens = [
    null,
    undefined,
    '',
    '   ',
    'not!valid*base64',
    'a'.repeat(4097),
    Buffer.from('not-json').toString('base64url'),
    Buffer.from('null').toString('base64url'),
    Buffer.from('[]').toString('base64url'),
    Buffer.from('"string"').toString('base64url'),
  ]
  for (const bad of badTokens) {
    assert.deepEqual(decodeFunnelState(bad), fallback)
  }

  // Tampered payload attempting conflicting OTO + downsell and disallowed addon IDs
  const tamperedPayload = Buffer.from(
    JSON.stringify({
      coreId: 'tampered',
      includeOrderBump: true,
      addonIds: ['evil-id', 'claims-guard-pack', 'claims-guard-pack', 'secrets-sprint-workbook'],
      oto1Decision: 'accepted',
      downsellDecision: 'accepted',
      includeContinuity: 1,
      sprintInterest: 0,
    }),
  ).toString('base64url')

  const decoded = decodeFunnelState(tamperedPayload)
  assert.deepEqual(decoded, {
    coreId: 'agentic-income-secrets',
    includeOrderBump: true,
    addonIds: ['claims-guard-pack'],
    oto1Decision: 'accepted',
    downsellDecision: 'not_shown',
    includeContinuity: true,
    sprintInterest: false,
  })
})

test('computeOrderSummary enforces exact superseding and bundleSavingsCents math', () => {
  // 1. OTO 1 ($147) supersedes core ($47), abos-pack-bundle ($99), claims-guard-pack ($39),
  // pathfinder ($29), affiliate-ops ($29), while keeping bump ($17) and vibe-os-pack ($24) additive.
  const oto1State = decideOto1(
    applyOrderBump(
      createDefaultFunnelState([
        'claims-guard-pack',
        'abos-pack-bundle',
        'pathfinder-skill-addon',
        'affiliate-ops-skill-addon',
        'vibe-os-pack',
      ]),
      true,
    ),
    'accepted',
  )
  const oto1Summary = computeOrderSummary(oto1State)
  assert.equal(oto1Summary.bundleSavingsCents, 12400)
  assert.equal(oto1Summary.formattedBundleSavings, '$124')
  assert.equal(oto1Summary.oneTimeSubtotalCents, 14700 + 1700 + 2400)
  assert.equal(oto1Summary.formattedOneTimeSubtotal, '$188')
  assert.equal(oto1Summary.monthlyRecurringCents, 0)
  assert.equal(oto1Summary.totalDueTodayCents, 18800)
  assert.deepEqual(oto1Summary.supersededItemIds, [
    'agentic-income-secrets',
    'claims-guard-pack',
    'abos-pack-bundle',
    'pathfinder-skill-addon',
    'affiliate-ops-skill-addon',
  ])
  for (const id of ['agentic-income-secrets', 'blueprint', 'abos-pack-bundle', 'claims-guard-pack', 'pathfinder-skill-addon', 'affiliate-ops-skill-addon', 'vibe-os-pack', 'secrets-sprint-workbook', 'secrets-operating-suite']) {
    assert.ok(oto1Summary.unlockedDeliverableIds.includes(id), `OTO 1 must unlock ${id}`)
  }

  // 2. OTO 1 Downsell ($79) supersedes core ($47) + claims-guard-pack ($39) => $7 savings
  const downsellState = decideDownsell(
    decideOto1(createDefaultFunnelState(['claims-guard-pack', 'vibe-os-pack']), 'declined'),
    'accepted',
  )
  const downsellSummary = computeOrderSummary(downsellState)
  assert.equal(downsellSummary.bundleSavingsCents, 700)
  assert.equal(downsellSummary.formattedBundleSavings, '$7')
  assert.equal(downsellSummary.oneTimeSubtotalCents, 7900 + 2400)
  assert.equal(downsellSummary.formattedTotalDueToday, '$103')
  assert.deepEqual(downsellSummary.supersededItemIds, ['agentic-income-secrets', 'claims-guard-pack'])

  // 3. ABOS bundle ($99) without OTO 1 supersedes standalone claims-guard-pack ($39) => $39 savings
  const abosState = createDefaultFunnelState(['abos-pack-bundle', 'claims-guard-pack'])
  const abosSummary = computeOrderSummary(abosState)
  assert.equal(abosSummary.bundleSavingsCents, 3900)
  assert.equal(abosSummary.formattedBundleSavings, '$39')
  assert.equal(abosSummary.oneTimeSubtotalCents, 4700 + 9900)
  assert.deepEqual(abosSummary.supersededItemIds, ['claims-guard-pack'])

  // 4. Continuity ($19/mo) + sprintInterest tracking
  const withContinuity = setSprintInterest(toggleContinuity(abosState, true), true)
  const contSummary = computeOrderSummary(withContinuity)
  assert.equal(contSummary.oneTimeSubtotalCents, 14600)
  assert.equal(contSummary.monthlyRecurringCents, 1900)
  assert.equal(contSummary.formattedMonthlyRecurring, '$19/mo')
  assert.equal(contSummary.totalDueTodayCents, 16500)
  assert.equal(contSummary.sprintRequested, true)
})

test('buildCheckoutManifest maps polarCatalogBindings gate statuses from products/catalog.json', () => {
  const fullState = toggleContinuity(
    decideOto1(
      applyOrderBump(
        createDefaultFunnelState(['vibe-os-pack', 'mcp-monetization-skill-pack']),
        true,
      ),
      'accepted',
    ),
    true,
  )
  const manifest = buildCheckoutManifest(fullState)
  const byId = new Map(manifest.polarCatalogBindings.map((b) => [b.itemId, b]))

  assert.equal(byId.get('blueprint')?.catalogProductId, 'blueprint')
  assert.equal(byId.get('blueprint')?.catalogGateStatus, 'for_sale')

  for (const gatedId of ['claims-guard-pack', 'abos-pack-bundle', 'vibe-os-pack', 'private-intel']) {
    assert.equal(byId.get(gatedId)?.catalogProductId, gatedId)
    assert.equal(byId.get(gatedId)?.catalogGateStatus, 'checkout_gated', gatedId)
  }

  for (const stagedId of [
    'agentic-income-secrets',
    'secrets-sprint-workbook',
    'mcp-monetization-skill-pack',
    'pathfinder-skill-addon',
    'secrets-operating-suite',
  ]) {
    assert.equal(byId.get(stagedId)?.catalogProductId, null)
    assert.equal(byId.get(stagedId)?.catalogGateStatus, 'staged_for_polar_upload', stagedId)
  }
})
