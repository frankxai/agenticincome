import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CRITERIA, draftComparison, exampleComparison, weightedScore } from '../lib/comparison-draft.ts'
import { normalizeAnalyticsEvent } from '../lib/analytics.ts'

const same = [3, 3, 3, 3, 3]

test('the five weights add up to 100 and the example adds up by hand', () => {
  assert.equal(CRITERIA.reduce((sum, c) => sum + c.weight, 0), 100)
  // 5*.30 + 3*.20 + 4*.20 + 4*.15 + 3*.15
  assert.equal(weightedScore(exampleComparison.scores.a), '3.95')
  // 4*.30 + 4*.20 + 2*.20 + 3*.15 + 5*.15
  assert.equal(weightedScore(exampleComparison.scores.b), '3.60')
})

test('who pays never changes the pick', () => {
  const picks = ['none', 'a', 'b', 'both'].map((pays) => draftComparison({ ...exampleComparison, pays }).pick)
  assert.equal(new Set(picks).size, 1)
  assert.match(picks[0], /^Choose Tool A for this job/)
})

test('it says so when the paying tool loses, and only then', () => {
  assert.match(draftComparison(exampleComparison).againstPay, /Tool B pays you and Tool A does not/)
  for (const pays of ['none', 'a', 'both']) assert.equal(draftComparison({ ...exampleComparison, pays }).againstPay, '')
  assert.equal(draftComparison({ ...exampleComparison, scores: { a: same, b: same } }).againstPay, '')
})

test('a gap under 0.20 is a tie and exactly 0.20 is not', () => {
  // One step on a 15% criterion is 0.15. One step on a 20% criterion is 0.20.
  assert.match(draftComparison({ ...exampleComparison, scores: { a: [3, 3, 3, 4, 3], b: same } }).pick, /^Too close to call/)
  assert.match(draftComparison({ ...exampleComparison, scores: { a: [3, 4, 3, 3, 3], b: same } }).pick, /^Choose Tool A/)
})

test('the draft always states payment and leaves two lines for the writer', () => {
  const { markdown } = draftComparison(exampleComparison)
  assert.match(markdown, /\n> Tool B may pay a commission/)
  assert.equal(markdown.match(/^TODO: /gm).length, 2)
})

test('empty names fall back, and a pipe or a line break cannot break the table', () => {
  assert.match(draftComparison({ ...exampleComparison, names: { a: ' ', b: '' } }).title, /^Tool A or Tool B\?$/)
  const { markdown } = draftComparison({ ...exampleComparison, names: { a: 'X|Y', b: 'Z\nQ' } })
  assert.ok(markdown.includes('| Criterion | Weight | X\\|Y | Z Q |'))
  const slash = draftComparison({ ...exampleComparison, names: { a: 'X\\|Y', b: 'Z' } }).markdown
  assert.ok(slash.includes('| Weight | X\\\\\\|Y | Z |'))
})

test('Blueprint page events carry the page and nothing the visitor typed', () => {
  for (const event of ['blueprint_trial_used', 'blueprint_draft_used', 'blueprint_draft_copied']) {
    assert.deepEqual(normalizeAnalyticsEvent({ event, path: '/offers/blueprint' }), { event, path: '/offers/blueprint' })
    assert.equal(normalizeAnalyticsEvent({ event, path: '/offers/blueprint', tool: 'typed by the visitor' }), null)
  }
})

test('the Blueprint page keeps its anchors, its closed state and its links to real pages', () => {
  const page = readFileSync(new URL('../app/offers/blueprint/page.tsx', import.meta.url), 'utf8')
  assert.match(page, /id="inspect-files"/)
  assert.match(page, /id="request-access"/)
  assert.match(page, /isCheckoutLive\(offer\.slug\)/)
  assert.match(page, /checkoutUrl\(offer\)/)
  assert.match(page, /const open = !testing && /)
  assert.doesNotMatch(page, /\/streams|whop\.com|buy\.polar\.sh|\u2014/)
})
