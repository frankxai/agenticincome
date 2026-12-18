import assert from 'node:assert/strict'
import test from 'node:test'
import { buildOfferSheet, formats, personas, sheetToText } from '../lib/offer-forge.ts'

const base = { persona: 'solo-operator', pain: 'I have tools but no working loop', outcome: 'one agent-run offer working in 30 days', format: 'playbook', hours: '0' }

test('builds a sheet with three call-to-action slots and a hypothesis price band', () => {
  const sheet = buildOfferSheet(base)
  assert.equal(sheet.valid, true)
  assert.equal(sheet.ctas.length, 3)
  assert.match(sheet.band, /hypothesis/)
  assert.deepEqual(sheet.warnings, [])
})

test('rejects missing buyer, empty text, long text and bad hours', () => {
  for (const patch of [{ persona: 'x' }, { format: 'x' }, { pain: '  ' }, { outcome: '' }, { pain: 'a'.repeat(281) }, { hours: '' }, { hours: '-1' }, { hours: '41' }, { hours: 'Infinity' }]) {
    assert.equal(buildOfferSheet({ ...base, ...patch }).valid, false, JSON.stringify(patch))
  }
})

test('warns when the outcome promises money or a guarantee', () => {
  for (const outcome of ['earn EUR 5,000 a month', 'passive income by Friday', 'guaranteed results']) {
    const sheet = buildOfferSheet({ ...base, outcome })
    assert.equal(sheet.valid, true)
    assert.equal(sheet.warnings.length, 1)
  }
})

test('warns when hours exceed what the format suggests', () => {
  assert.equal(buildOfferSheet({ ...base, format: 'seat', hours: '1' }).warnings.length, 0)
  assert.equal(buildOfferSheet({ ...base, format: 'seat', hours: '3' }).warnings.length, 1)
  assert.equal(buildOfferSheet({ ...base, format: 'playbook', hours: '2' }).warnings.length, 1)
})

test('every persona and format builds, and the text export keeps the do-not-claim list', () => {
  for (const persona of personas) for (const format of formats) {
    assert.equal(buildOfferSheet({ ...base, persona: persona.id, format: format.id, hours: '0' }).valid, true)
  }
  const text = sheetToText(buildOfferSheet(base))
  assert.match(text, /Do not claim/)
  assert.match(text, /No income promise/)
})
