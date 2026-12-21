import test from 'node:test'
import assert from 'node:assert/strict'
import { claimExample, disclosure, trialResult } from '../lib/offer-trial.ts'
import { readFileSync } from 'node:fs'
import { getOffer, checkoutUrl } from '../lib/offers.ts'
import { catalogRefusal, findCatalogProduct } from '../lib/polar.ts'
import { PACK_MANIFESTS } from '../lib/pack-manifests.ts'

test('only observed passes count and a tie delays the offer', () => {
  for (let score = 0; score <= 8; score++) {
    const {decision, followUp} = trialResult(true, score, false, false)
    assert.ok(decision.includes(score < 7 ? 'Ash' : score > 7 ? 'Cedar' : 'Tie'))
    assert.equal(followUp.includes('30 days'), score !== 7)
    assert.match(trialResult(true, score, true, false).decision, /Hold/)
  }
})
test('unusable scores cannot recommend a partner', () => {
  for (const score of [NaN, -1, 7.5, 9]) assert.match(trialResult(true, score, false, false).decision, /Hold/)
})
test('adding a disclosure still needs human review', () => {
  assert.match(trialResult(false, 5, false, false).decision, /Hold/)
  assert.match(trialResult(false, 5, false, true).decision, /Review on mobile/)
})

test('the exported disclosure precedes the paid link and held links stay inactive', () => {
  const [, notice, link] = claimExample(true)
  assert.equal(notice, disclosure)
  assert.match(link, /^\[Get this tool\]\(https:/)
  assert.doesNotMatch(claimExample(false).join('\n'), /\]\(/)
})

test('the two example prices agree with the gated catalog', () => {
  for (const [slug, cents] of [['blueprint', 6700], ['claims-guard-pack', 3900]]) {
    const offer = getOffer(slug)
    const product = findCatalogProduct(slug)
    assert.equal(product.price_cents, cents)
    assert.equal(offer.price, '$' + cents / 100)
    assert.equal(catalogRefusal(product), 'checkout_gated')
    assert.equal(checkoutUrl(offer), null)
  }
})

test('the public scanner citation stays tied to the recorded miss and separate from planned support', () => {
  const ui = readFileSync('components/OfferTrial.tsx', 'utf8')
  const report = readFileSync('docs/evidence/offer-trials/strict.txt', 'utf8')
  const missing = readFileSync('docs/evidence/offer-trials/missed.md', 'utf8')
  assert.match(ui, /ba404c30d0d3aff49586a1257b2e441f005aaf6e\/packs\/claims-guard-pack\/scripts\/claims-guard\.mjs/)
  assert.match(ui, /v0\.2\.0 scanner/)
  assert.match(report, /missed\.md\s+Composite verdict: PASS/)
  assert.match(missing, /\[Get this tool\]\(https:\/\/example.com\/\?affiliate=sponsor\)/)
  assert.doesNotMatch(missing, /commission/i)
  assert.doesNotMatch(getOffer('claims-guard-pack').support, /install instructions/i)
  assert.doesNotMatch(PACK_MANIFESTS['claims-guard-pack'].buyIf, /deterministic/i)
})

test('Blueprint deliverables cover the preview inventory without unconfirmed counts', () => {
  const items = getOffer('blueprint').deliverables
  const files = PACK_MANIFESTS.blueprint.files
  assert.equal(items.length, 7)
  assert.deepEqual(items.map(item => item.split(' • ')[0]).sort(), files.map(file => file.path.split('/').pop()).sort())
  assert.doesNotMatch(items.join(' '), /60-minute|12-row|3-gate|12-point/)
})
