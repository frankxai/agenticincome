import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import {
  ASSUMPTION_FIELDS, DEFAULT_SETUP, REACH_STEPS, STREAM_IDS, clampSetup, evaluateStream, explain, parseAmount, rampText,
  readAddress, streamPlanMarkdown, streams, validAssumption, writeAddress,
} from '../lib/streams.ts'
import { withoutHash } from '../lib/analytics.ts'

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
  const rank = { fits: 0, slow: 1, time: 2, reach: 2, both: 3, loses: 4 }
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
  assert.match(page, /We guessed every starting value/)
})

test('the climb pays for every hour it uses', () => {
  const monthly = { ...base, upkeepHours: 0 }
  // Eight customers needed, 52 hours a month.
  const r = evaluateStream('monthly', { ...monthly, sellHours: 1, serveHours: 5 }, { hoursPerWeek: 12, target: 640, reach: 10000 })
  // Six hours for each new customer buys 8.67 in month one.
  assert.equal(r.monthsToTarget, 1)
  const slower = evaluateStream('monthly', { ...monthly, sellHours: 8, serveHours: 5 }, { hoursPerWeek: 12, target: 640, reach: 10000 })
  // Month 1: 4. Month 2: 3.6 stay and take 18h, 34h buys 2.6. Month 3: 7.4. Month 4: 8.1.
  assert.equal(slower.monthsToTarget, 4)
  const upkeep = evaluateStream('monthly', { ...monthly, sellHours: 8, serveHours: 5, upkeepHours: 5 }, { hoursPerWeek: 12, target: 640, reach: 10000 })
  assert.ok(upkeep.monthsToTarget === null || upkeep.monthsToTarget > 4)
})

test('a level that holds but takes over three years to reach is not called a fit', () => {
  const operate = streams.find((s) => s.id === 'operate')
  const r = evaluateStream(operate.cadence, operate.assumptions, { hoursPerWeek: 12, target: 2000, reach: 10 })
  assert.equal(r.verdict, 'slow')
  assert.match(explain(operate, r), /more than three years/)
  for (const s of streams) for (const reach of REACH_STEPS) for (let hoursPerWeek = 2; hoursPerWeek <= 40; hoursPerWeek += 1) for (const target of [250, 2000, 5000, 10000]) {
    const x = evaluateStream(s.cadence, s.assumptions, { hoursPerWeek, target, reach })
    assert.equal(x.verdict === 'fits', x.monthsToTarget !== null, `${s.id} ${hoursPerWeek} ${target} ${reach}`)
    assert.equal(['time', 'both'].includes(x.verdict), x.hours.total > x.hours.available)
    if (x.verdict === 'time') assert.match(explain(s, x), new RegExp(` ${(x.hours.total - x.hours.available).toLocaleString('en-IE')} more hours`))
    if (x.verdict === 'reach') assert.match(explain(s, x), new RegExp(` ${(x.people.needed - x.people.available).toLocaleString('en-IE')} more of`))
  }
})

test('build time and the first sale both count before the first sale', () => {
  assert.equal(evaluateStream('once', { ...base, buildHours: 12, sellHours: 1 }, setup).firstSaleWeeks, 2)
  assert.equal(evaluateStream('once', { ...base, buildHours: 11, sellHours: 1 }, setup).firstSaleWeeks, 1)
})

test('amounts are read the way people type them', () => {
  for (const [raw, value] of [['1200', 1200], ['1,200', 1200], ['1.200', 1200], ['12,500', 12500], ['1.200,50', 1200.5], ['1,200.50', 1200.5], ['1,000,000', 1000000], ['0,5', 0.5], ['0.125', 0.125], ['€ 59', 59], ['6%', 6], ['2,5', 2.5]])
    assert.equal(parseAmount(raw), value, raw)
  for (const raw of ['', 'abc', '1e9', '1,2,3', '1.2.3', '12,00,5', '.', 'Infinity']) assert.ok(Number.isNaN(parseAmount(raw)), raw)
  assert.equal(validAssumption('price', 100001), false)
  assert.equal(validAssumption('price', NaN), false)
})

test('settings from an address land on values the sliders can show', () => {
  assert.deepEqual(clampSetup({ hoursPerWeek: '12.4', target: '333', reach: '999' }), { hoursPerWeek: 12, target: 250, reach: 1000 })
})

test('the copied plan carries edited assumptions and never a zero it did not calculate', () => {
  const kit = streams.find((s) => s.id === 'kit')
  assert.match(streamPlanMarkdown(kit, { ...kit.assumptions, price: 149 }, DEFAULT_SETUP), /Price: €149/)
  const losing = streamPlanMarkdown(kit, { ...kit.assumptions, price: 0 }, DEFAULT_SETUP)
  assert.match(losing, /People to reach: not calculated/)
  const comparisons = streams.find((s) => s.id === 'comparisons')
  assert.match(streamPlanMarkdown(comparisons, comparisons.assumptions, DEFAULT_SETUP), /Average commission:/)
})

test('page counts leave the visitor’s numbers in the browser', () => {
  assert.deepEqual(withoutHash({ type: 'pageview', url: 'https://www.agenticincome.ai/streams?ref=x#h=12&t=2000' }), { type: 'pageview', url: 'https://www.agenticincome.ai/streams?ref=x' })
  const layout = readFileSync('app/layout.tsx', 'utf8')
  assert.doesNotMatch(layout, /@vercel\/(analytics|speed-insights)/)
})

test('an address restores changed assumptions and ignores anything else', () => {
  const month = { hoursPerWeek: 20, target: 3000, reach: 800 }
  const edits = { kit: { price: '1,200', sellHours: '0,5' }, tool: { lossPercent: '7' } }
  assert.deepEqual(readAddress(writeAddress(month, 'kit', edits)), { setup: month, id: 'kit', edits })
  assert.deepEqual(readAddress('h=20&t=3000&r=800&s=nope&kit.price=-1&kit.nope=3&__proto__.price=4&setup.price=abc'), { setup: month, id: undefined, edits: {} })
  assert.equal(readAddress(''), null)
})
