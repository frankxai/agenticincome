import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { verifyManifest } from '../scripts/verify-manifest.mjs'
import { auditText } from '../scripts/claims-audit.mjs'
import { analyzeCatalog, deriveActionability } from '../scripts/catalog-check.mjs'
import { evaluateOfferEconomics } from '../scripts/offer-economics.mjs'
import { resolveSingleRail } from '../reference/single-rail-checkout.ts'

test('verifyManifest passes against the packaged MANIFEST.json', () => {
  const manifestPath = new URL('../MANIFEST.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
  const report = verifyManifest(manifestPath)
  assert.equal(report.ok, true, JSON.stringify(report.results.filter((r) => !r.ok)))
  assert.ok(report.checked >= 10)
})

test('claimsAudit flags multiplier hype, placeholders, DFA urgency, and un-disclosed affiliate links', () => {
  const bad = [
    '# Sample page',
    'Get 10' + 'x growth today! [INSERT_PRICE]',
    'Only 2 left before it expires.',
    'Buy via https://example.com/?via=partner',
  ].join('\n')
  const findings = auditText(bad, 'bad.md')
  const rules = new Set(findings.map((f) => f.rule))
  assert.ok(rules.has('unsourced-income-claim'))
  assert.ok(rules.has('unresolved-placeholder'))
  assert.ok(rules.has('dfa-urgency-risk'))
  assert.ok(rules.has('missing-affiliate-disclosure'))

  const clean = [
    '# Honest comparison',
    'Affiliate link disclosure: we may earn a commission on https://example.com/?via=partner.',
    'Non-affiliate alternative: self-hosted open-source tool.',
  ].join('\n')
  assert.equal(auditText(clean, 'clean.md').filter((f) => f.severity === 'error').length, 0)
})

test('catalogCheck derives actionability deterministically and blocks formula injection', () => {
  assert.equal(deriveActionability({ program_status: 'closed-to-new', recurring_window: '12-month', cookie_days: '60' }), 'skip')
  assert.equal(deriveActionability({ program_status: 'active', recurring_window: '12-month', cookie_days: '60' }), 'enroll')
  assert.equal(deriveActionability({ program_status: 'active', recurring_window: '12-month', cookie_days: 'not_published' }), 'watch')

  const csv = [
    'slug,tool_name,category,program_status,commission_terms,recurring_window,cookie_days,network,non_affiliate_alternative,verified_at,primary_source_url,drift_risk_note',
    'beehiiv,Beehiiv,creator,active,50%,12-month,60,direct,Substack,2026-09-28,https://www.beehiiv.com/partners,ok',
    'bad,Bad,creator,active,=CMD(),one-time,30,direct,Local,2026-09-28,https://example.com,bad',
  ].join('\n')
  const report = analyzeCatalog(csv, { asOfDate: '2026-12-04', maxAgeDays: 60 })
  assert.equal(report.ok, false)
  assert.equal(report.stale.length, 2)
  assert.ok(report.errors.some((e) => e.includes('formula prefix')))
})

test('resolveSingleRail enforces strict Polar OR External mutual exclusion', () => {
  const product = { id: 'blueprint', price_cents: 6700, status: 'for sale via Polar' }
  const keys = { polarProductEnvKey: 'POLAR_PRODUCT_ID_BLUEPRINT', externalUrlEnvKey: 'AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL' }

  const polarOnly = resolveSingleRail(product, {
    CHECKOUT_RELEASE: 'live',
    POLAR_ACCESS_TOKEN: 'tok',
    POLAR_PRODUCT_ID_BLUEPRINT: 'prod_1',
    POLAR_SUCCESS_URL: 'https://agenticincome.ai',
  }, keys)
  assert.deepEqual(polarOnly, { ok: true, rail: 'polar-api', reason: 'ok' })

  const externalOnly = resolveSingleRail(product, {
    CHECKOUT_RELEASE: 'live',
    AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL: 'https://whop.com/checkout/blueprint',
  }, keys)
  assert.deepEqual(externalOnly, {
    ok: true,
    rail: 'external-link',
    reason: 'ok',
    checkoutUrl: 'https://whop.com/checkout/blueprint',
  })

  const bothConfigured = resolveSingleRail(product, {
    CHECKOUT_RELEASE: 'live',
    POLAR_ACCESS_TOKEN: 'tok',
    POLAR_PRODUCT_ID_BLUEPRINT: 'prod_1',
    POLAR_SUCCESS_URL: 'https://agenticincome.ai',
    AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL: 'https://whop.com/checkout/blueprint',
  }, keys)
  assert.deepEqual(bothConfigured, { ok: false, rail: 'none', reason: 'dual_rail_conflict' })
})

test('evaluateOfferEconomics computes break-even volume cleanly and fails closed on invalid inputs', () => {
  const report = evaluateOfferEconomics({
    unitPrice: 67,
    unitCost: 4,
    refundRatePct: 5,
    monthlyVisits: 2000,
    conversionRatePct: 1.5,
    monthlyGoal: 3000,
  })
  assert.equal(report.illustrativeScenarioOnly, true)
  assert.equal(report.unitMetrics.netContributionPerSale, 59.65)
  assert.equal(report.unitMetrics.salesNeededForGoal, 51)
  assert.equal(report.illustrativeScenarios.length, 3)
  assert.equal(report.illustrativeScenarios[1].estimatedOrders, 30)

  assert.throws(() => evaluateOfferEconomics({ unitPrice: 0 }), /greater than 0/)
  assert.throws(() => evaluateOfferEconomics({ unitPrice: 67, unitCost: -1 }), /negative/)
  assert.throws(() => evaluateOfferEconomics({ unitPrice: 10, unitCost: 12 }), /positive/)
})

test('shipped 19-row recurring-payer-catalog.csv and 00-README.md pass validation cleanly', () => {
  const csvPath = new URL('../recurring-payer-catalog.csv', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
  const readmePath = new URL('../00-README.md', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
  const catalogReport = analyzeCatalog(readFileSync(csvPath, 'utf8'), { asOfDate: '2026-12-06', maxAgeDays: 120 })
  assert.equal(catalogReport.ok, true, catalogReport.errors.join('; '))
  assert.equal(catalogReport.summary.total, 19)

  const readmeErrors = auditText(readFileSync(readmePath, 'utf8'), '00-README.md').filter((f) => f.severity === 'error')
  assert.equal(readmeErrors.length, 0, JSON.stringify(readmeErrors))
})
