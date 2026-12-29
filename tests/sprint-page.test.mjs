import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { offers } from '../lib/offers.ts'
import { ACTIONS, briefLines, briefMailto, EMPTY_BRIEF, LIMITS, missingFromBrief, STARTS } from '../lib/sprint-brief.ts'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const page = read('app/offers/implementation-sprint/page.tsx')
const form = read('app/offers/implementation-sprint/BriefForm.tsx')
const scope = read('products/implementation-sprint/PRODUCT.md')
const full = { offer: 'A course for new bakers', page: 'https://example.com/course', action: ACTIONS[0], stops: 'They ask what it costs', start: STARTS[1] }

test('a brief needs what is sold and what a visitor should do', () => {
  assert.deepEqual(missingFromBrief(EMPTY_BRIEF), ['offer', 'action'])
  assert.deepEqual(missingFromBrief({ ...full, offer: '   ' }), ['offer'])
  assert.deepEqual(missingFromBrief({ ...full, action: 'Give me money' }), ['action'])
  assert.deepEqual(missingFromBrief({ ...EMPTY_BRIEF, offer: full.offer, action: full.action }), [])
})

test('empty optional answers are left out, never guessed', () => {
  const lines = briefLines({ ...EMPTY_BRIEF, offer: full.offer, action: full.action }).join('\n')
  assert.doesNotMatch(lines, /page today|stops buyers|start:/)
  const all = briefLines(full).join('\n')
  for (const answer of Object.values(full)) assert.ok(all.includes(answer), answer)
})

test('an answer cannot add mail fields or extra lines', () => {
  const link = briefMailto({ ...full, offer: 'Cakes&bcc=someone@example.com\r\nSubject: other' })
  const url = new URL(link)
  assert.deepEqual([...url.searchParams.keys()], ['subject', 'body'])
  assert.equal(url.pathname, 'frank@frankx.ai')
  assert.match(url.searchParams.get('body'), /Cakes&bcc=someone@example\.com Subject: other/)
})

test('the longest brief in plain letters stays short enough for a mail link', () => {
  const long = { ...full, offer: 'a '.repeat(LIMITS.offer), page: 'b'.repeat(999), stops: 'c '.repeat(LIMITS.stops) }
  assert.ok(briefMailto(long).length < 2000, String(briefMailto(long).length))
})

test('the brief and its mail link never reach analytics', () => {
  for (const call of form.matchAll(/trackClientEvent\([^)]*\)/g)) assert.doesNotMatch(call[0], /mailto|briefText|brief\./)
  assert.doesNotMatch(form, /TrackedLink|fetch\(|localStorage|sessionStorage/)
})

test('the days on the page match the written scope', () => {
  for (const [shown, written] of [['Days 1 and 2', 'Days 1–2'], ['Days 3 and 4', 'Days 3–4'], ['Days 5 to 8', 'Days 5–8'], ['Days 9 and 10', 'Days 9–10']]) {
    assert.ok(page.includes(shown), shown)
    assert.ok(scope.includes(written), written)
  }
  assert.match(scope, /No revenue or traffic guarantees/)
  assert.match(page, /We cannot promise that/)
})

test('the page quotes no price while the offer has none', () => {
  assert.equal(offers.find((offer) => offer.slug === 'implementation-sprint').price, 'Scoped proposal')
  assert.doesNotMatch(page, /[$€£]\s?\d/)
})
