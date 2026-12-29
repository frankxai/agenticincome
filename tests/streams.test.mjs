import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import {
  ASSUMPTION_FIELDS, DEFAULT_SETUP, STREAM_IDS, clampSetup, evaluateStream, explain, rampText,
  streamPlanMarkdown, streams, validAssumption,
} from '../lib/streams.ts'

const base = { price: 100, feePercent: 10, unitCost: 10, sellHours: 1, serveHours: 1, upkeepHours: 2, buildHours: 9, peoplePerSale: 10, lossPercent: 10 }
const setup = { hoursPerWeek: 12, target: 800, reach: 400 }

test('one-off sales: hand-worked example', () => {
  // Keep 100 - 10% - 10 = 80. 800 / 80 = 10 sales. 10h selling + 10h serving + 2h upkeep = 22 of 52h. 100 people.
  const r = evaluateStream('once', base, setup)
  assert.equal(r.contribution, 80)
  assert.equal(r.customers, 10)
  assert.equal(r.hours.total, 22)
  assert.equal(r.hours.available, 52)
  assert.equal(r.people.needed, 100)
  assert.equal(r.verdict, 'fits')
  assert.equal(r.firstSaleWeeks, 1)
  assert.equal(r.monthsToTarget, 1)
})

test('monthly customers: only lost customers need replacing, and the climb is counted', () => {
  const r = evaluateStream('monthly', base, { ...setup, reach: 40 })
  assert.equal(r.customers, 10)
  assert.equal(r.newPerMonth, 1)
  assert.equal(r.people.needed, 10)
  // Four new customers a month, 10% lost: 4, 7.6, 10.84. Month three.
  assert.equal(r.monthsToTarget, 3)
})

test('each verdict names the real shortage', () => {
  assert.equal(evaluateStream('once', { ...base, serveHours: 6 }, setup).verdict, 'time')
  assert.equal(evaluateStream('once', base, { ...setup, reach: 99 }).verdict, 'reach')
  assert.equal(evaluateStream('once', base, { ...setup, reach: 100 }).verdict, 'fits')
  assert.equal(evaluateStream('once', { ...base, serveHours: 6 }, { ...setup, reach: 10 }).verdict, 'both')
  const loses = evaluateStream('once', { ...base, unitCost: 90 }, setup)
  assert.equal(loses.verdict, 'loses')
  assert.equal(loses.monthsToTarget, null)
})

test('a steady month that fits is never reported as reachable when growth stalls below it', () => {
  // Gains two a month and loses 10%: settles at 20 customers, so 21 never happens.
  const r = evaluateStream('monthly', { ...base, peoplePerSale: 20, serveHours: 0 }, { ...setup, target: 1680, reach: 40 })
  assert.equal(r.customers, 21)
  assert.equal(r.monthsToTarget, null)
  assert.equal(r.verdict, 'reach')
})

test('more hours or more reach never makes a stream worse', () => {
  const rank = { fits: 0, time: 1, reach: 1, both: 2, loses: 3 }
  for (const s of streams) for (const target of [250, 2000, 10000]) for (const reach of [10, 400, 10000]) {
    let last = Infinity
    for (let hoursPerWeek = 2; hoursPerWeek <= 40; hoursPerWeek += 2) {
      const score = rank[evaluateStream(s.cadence, s.assumptions, { hoursPerWeek, target, reach }).verdict]
      assert.ok(score <= last, `${s.id} worsened at ${hoursPerWeek}h`)
      last = score
    }
  }
})

test('every stream is complete, every starting value is valid, every link resolves', () => {
  assert.deepEqual(streams.map((s) => s.id), [...STREAM_IDS])
  for (const s of streams) {
    for (const f of ASSUMPTION_FIELDS) assert.ok(validAssumption(f.key, s.assumptions[f.key]), `${s.id}.${f.key}`)
    assert.deepEqual(s.stages.map((x) => x.name), ['Discover', 'Validate', 'Build', 'Launch', 'Scale'])
    assert.ok(s.stop.length > 20)
    for (const stage of s.stages) {
      assert.equal(Boolean(stage.href), Boolean(stage.link))
      if (!stage.href) continue
      assert.ok(existsSync(`app${stage.href}/page.tsx`) || existsSync(`app${stage.href}/page.mdx`), `${s.id}: ${stage.href}`)
    }
  }
})

test('the starting example shows real differences between streams', () => {
  const verdicts = new Set(streams.map((s) => evaluateStream(s.cadence, s.assumptions, DEFAULT_SETUP).verdict))
  assert.ok(verdicts.has('fits') && verdicts.has('reach'), [...verdicts].join())
})

test('setup values from an address are bounded', () => {
  assert.deepEqual(clampSetup({ hoursPerWeek: '999', target: '-4', reach: 'x' }), { hoursPerWeek: 40, target: 250, reach: 400 })
  assert.deepEqual(clampSetup({}), DEFAULT_SETUP)
  assert.deepEqual(clampSetup({ hoursPerWeek: '' }), DEFAULT_SETUP)
})

test('copy states assumptions, never an income promise', () => {
  for (const s of streams) {
    const r = evaluateStream(s.cadence, s.assumptions, DEFAULT_SETUP)
    const text = [s.name, s.what, s.suits, s.stop, explain(s, r), rampText(s, r), streamPlanMarkdown(s, s.assumptions, DEFAULT_SETUP, '2026-12-29')].join('\n')
    assert.doesNotMatch(text, /you(?:'| wi)ll (?:earn|make)|guarantee|passive|effortless|NaN|Infinity|undefined|\u2014/i, s.id)
    assert.match(text, /It is not a forecast/)
  }
  const page = readFileSync('app/streams/page.tsx', 'utf8')
  assert.match(page, /starting guesses/i)
})
