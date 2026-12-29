import './support/alias.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { DEFAULT_SETUP, evaluateStream, explain, fitSentence, strain, streams, verdictText, whatWouldFit } from '../lib/streams.ts'
import { emptyBrief, testBriefMarkdown } from '../lib/test-brief.ts'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const home = read('app/page.tsx')
const opening = read('components/home/StreamOpening.tsx')

test('the opening leads to the plan on this page, and keeps the implementation offer beside it', () => {
  assert.match(home, /<StreamOpening \/>/)
  assert.match(opening, /href="#your-plan" className="cta">Build my free plan/)
  assert.match(opening, /href=\{planner\} className="cta-secondary">Add your buyer and prices/)
  assert.match(opening, /href="\/offers\/implementation-sprint" className="cta-secondary">Scope an implementation/)
  assert.match(opening, /href="\/workbench\/offer-brief"/)
})

test('the board and the plan say where the numbers come from and promise no income', () => {
  assert.match(opening, /Prices and hours are our guesses, before tax\./)
  assert.match(opening, /does not forecast income/)
  assert.doesNotMatch(opening, /you (?:will|can) (?:earn|make)|passive|guarantee/i)
})

test('the plan on the page is the file that gets downloaded', () => {
  assert.match(opening, /streamPlanMarkdown\(stream, stream\.assumptions, setup\)/)
  assert.match(opening, /testBriefMarkdown\(emptyBrief\)/)
  const days = testBriefMarkdown(emptyBrief).split('\n').filter((row) => row.startsWith('- [ ] Day'))
  assert.equal(days.length, 5)
  for (const row of days) assert.match(row, /^- \[ \] (Days? [^:]+): (.+?)(?: Keep: .+)?$/)
})

test('the first view shows streams that fit and streams that do not', () => {
  const verdicts = streams.map((s) => evaluateStream(s.cadence, s.assumptions, DEFAULT_SETUP).verdict)
  assert.ok(verdicts.includes('fits') && verdicts.some((v) => v !== 'fits'))
  assert.deepEqual([0, 1, 3, 6].map(fitSentence), ['None of the six can reach your target', 'One of the six can reach your target', 'Three of the six can reach your target', 'All six can reach your target'])
})

test('visitor numbers never reach analytics from the home page', () => {
  const calls = opening.match(/trackClientEvent\([^)]*\)?[^\n]*/g)
  assert.equal(calls.length, 3)
  for (const call of calls) assert.doesNotMatch(call, /hoursPerWeek|target|reach|planner/)
})

test('the page ends on the same action, and the Blueprint list comes from the package manifest', () => {
  const close = home.slice(home.indexOf('data-scene="close"'))
  assert.match(close, /href="#your-plan" className="cta">Build my free plan/)
  assert.match(home, /PACK_MANIFESTS\.blueprint\.files\.map/)
  assert.match(home, /Checkout is closed\./)
  assert.match(home, /verified\.slice\(0, PARTNER_ROWS\)/)
})

test('a stream that needs months to reach the target says so everywhere', () => {
  const community = streams.find((s) => s.id === 'community')
  const result = evaluateStream(community.cadence, community.assumptions, DEFAULT_SETUP)
  assert.ok(result.monthsToTarget > 1)
  assert.equal(verdictText(result), `Fits from month ${result.monthsToTarget}`)
  assert.match(explain(community, result), new RegExp(`from month ${result.monthsToTarget} of steady selling`))
  assert.doesNotMatch(opening, /VERDICT_LABEL/)
})

test('the closest stream is the one that runs least past the visitor’s limits', () => {
  const month = { hoursPerWeek: 2, target: 10000, reach: 10 }
  const results = streams.map((s) => evaluateStream(s.cadence, s.assumptions, month))
  assert.ok(results.every((r) => strain(r) > 1))
  assert.ok(streams.map((s) => evaluateStream(s.cadence, s.assumptions, DEFAULT_SETUP)).every((r) => (r.verdict === 'fits') === (strain(r) <= 1)))
})

test('advice for a month where nothing fits is tried before it is given', () => {
  const kinds = new Set()
  for (const month of [{ hoursPerWeek: 2, target: 10000, reach: 10 }, { hoursPerWeek: 12, target: 2000, reach: 100 }, { hoursPerWeek: 4, target: 6000, reach: 5000 }]) {
    for (const s of streams) {
      if (evaluateStream(s.cadence, s.assumptions, month).verdict === 'fits') continue
      const advice = whatWouldFit(s, s.assumptions, month)
      if (advice === null) continue
      const single = !advice.includes(' and ') && !advice.startsWith('Add hours, reach more people and')
      if (/lower the target/i.test(advice) && single) assert.equal(evaluateStream(s.cadence, s.assumptions, { ...month, target: 250 }).verdict, 'fits', s.id)
      if (/add hours/i.test(advice) && single) assert.equal(evaluateStream(s.cadence, s.assumptions, { ...month, hoursPerWeek: 40 }).verdict, 'fits', s.id)
      kinds.add(advice)
    }
  }
  assert.ok(kinds.size > 2)
  const hard = { hoursPerWeek: 2, target: 10000, reach: 10 }
  for (const s of streams) assert.notEqual(whatWouldFit(s, s.assumptions, hard), 'Lower the target.')
})
