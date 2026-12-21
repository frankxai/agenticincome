import test from 'node:test'
import assert from 'node:assert/strict'
import { claimExample, disclosure, trialResult } from '../lib/offer-trial.ts'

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
