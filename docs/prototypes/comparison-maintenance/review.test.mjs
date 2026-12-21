import { test } from 'node:test'
import assert from 'node:assert/strict'
import { review } from './review.mjs'
import sample from './sample.json' with { type: 'json' }

test('a vendor change holds both passages, including email', () => {
  const result = review(sample, '2026-12-20')
  assert.deepEqual(result.map(x => x.action), ['Hold • revision changed', 'Hold • revision changed', 'Recheck • due'])
  assert.equal(review(sample, '2026-12-19')[2].action, 'No scheduled action')
})
test('missing sources hold every dependent passage', () => {
  assert.ok(review({...sample, sources:[]}, '2026-12-20').every(x => x.action.includes('missing')))
})
test('reject ambiguous dates and duplicate sources', () => {
  assert.throws(() => review(sample, '2026-02-29'), /real date/)
  assert.throws(() => review({...sample, sources:sample.sources.concat(sample.sources)}, '2026-12-21'), /Duplicate/)
})
