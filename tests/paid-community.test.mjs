import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { estimate, example } from '../lib/paid-community.ts'

test('costs a working month in cents and rounds payback up', () => {
  assert.deepEqual(estimate(example), { contribution: 3200, threshold: 12, capacity: 20,
    feasible: true, balance: 15200, payback: 3, hours: 7.2, seats: 16, minutes: 12, fixed: 36000, setup: 45000 })
  assert.equal(estimate({ ...example, seats: '11' }).balance, -800)
  assert.equal(estimate({ ...example, seats: '12' }).balance, 2400)
  assert.equal(estimate({ ...example, net: '49,50' }).balance, 16000)
})
test('fractional cents accumulate before a whole-seat threshold or payback decision', () => {
  const close = { ...example, hourly: '20', minutes: '1', group: '0', net: '10', variable: '0', fixed: '58.01', seats: '6' }
  assert.equal(estimate(close).balance, -1)
  assert.equal(estimate(close).threshold, 7)
  assert.equal(estimate({ ...close, fixed: '58.00' }).threshold, 6)
  assert.equal(estimate({ ...close, fixed: '57.99', setup: '1' }).payback, 100)
})
test('never suggests a payback for work that exceeds the calendar', () => {
  const stress = estimate(example, 10)
  assert.deepEqual([stress.threshold, stress.capacity, stress.payback], [17, 10, null])
  const impossible = estimate({ ...example, seats: '21' })
  assert.ok(impossible.balance > 0 && !impossible.feasible && impossible.payback === null)
  assert.equal(estimate({ ...example, group: '9', seats: '0' }).feasible, false)
  assert.equal(estimate({ ...example, seats: '20' }).feasible, true)
})
test('rejects invalid entries and reflects zero or negative unit margin', () => {
  for (const patch of [{ net: '' }, { seats: '3.2' }, { minutes: '0' }, { group: '-2' },
    { hourly: 'Infinity' }, { setup: '1e100' }, { fixed: '1.234' }, { seats: '10001' }]) {
    assert.equal(estimate({ ...example, ...patch }), null)
  }
  assert.equal(estimate({ ...example, net: '17' }).threshold, null)
  assert.equal(estimate({ ...example, net: '10' }).payback, null)
  assert.equal(estimate({ ...example, setup: '0' }).payback, 0)
})
test('Circle stays visible, direct and disclosed after catalog sync', () => {
  const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
  const rows = JSON.parse(read('data/programs.json')).programs.filter(p => p.tool === 'Circle')
  assert.equal(rows.length, 1)
  assert.equal(rows[0].ourLink, 'https://try.circle.so/4udyeaa52g80')
  assert.match(read('components/AffiliateLink.tsx'), /rel="sponsored nofollow noopener"/)
  const guide = read('app/workbench/paid-community/page.tsx')
  assert.match(guide, /commission[\s\S]+<h1>[\s\S]+commission[\s\S]+<AffiliateLink tool="Circle"/)
  for (const page of ['app/sitemap.ts', 'app/tools/page.tsx', 'app/workbench/page.tsx']) {
    assert.ok(read(page).includes('/workbench/paid-community'))
  }
})
