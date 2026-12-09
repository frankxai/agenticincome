import assert from 'node:assert/strict'
import test from 'node:test'
import { builders, costOfBuild, emptyReceipt, lowestAccepted } from '../lib/app-builder-cost.ts'

const run = { ...emptyReceipt, price: '20', allowance: '1000', units: '250', charges: '2', hosting: '3.50', minutes: '15', hourly: '40', outcome: 'passed' }
test('allocates included credits and counts separate charges, hosting and labour once', () => {
  assert.deepEqual(costOfBuild(run), { valid: true, unitRate: .02, allocated: 5, external: 5.5, labour: 10, total: 20.5 })
  assert.equal(costOfBuild({ ...run, billing: 'direct' }).total, 15.5)
  assert.equal(costOfBuild({ ...run, price: '0' }).unitRate, 0)
})
test('requires explicit costs and rejects impossible or non-finite credit allocations', () => {
  for (const patch of [{ allowance: '0' }, { units: '1001' }, { hourly: '' }, { charges: '-1' }, { units: 'Infinity' }, { minutes: '9'.repeat(400) }]) {
    assert.equal(costOfBuild({ ...run, ...patch }).valid, false)
  }
})
test('selects only complete accepted runs and preserves ties at currency precision', () => {
  const book = Object.fromEntries(builders.map(name => [name, { ...emptyReceipt }]))
  book.Replit = run
  book.Manus = { ...run, outcome: 'failed', price: '0' }
  assert.deepEqual(lowestAccepted(book), [])
  book.Kimi = { ...run, charges: '2.001' }
  assert.deepEqual(lowestAccepted(book), ['Replit', 'Kimi'])
})
