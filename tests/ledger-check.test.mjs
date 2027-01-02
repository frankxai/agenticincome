import test from 'node:test'
import assert from 'node:assert/strict'
import { ledgerCall, sampleLedger, STALE_AFTER_DAYS } from '../lib/ledger-check.ts'

const row = { tool: 'x', terms: '', windowDays: 30, open: true, recurring: true, age: 0 }

test('a paid link needs an open program, a published window and a reading within 90 days', () => {
  assert.equal(ledgerCall(row), 'use')
  assert.equal(ledgerCall({ ...row, age: STALE_AFTER_DAYS }), 'use')
  assert.equal(ledgerCall({ ...row, age: STALE_AFTER_DAYS + 1 }), 'reread')
  assert.equal(ledgerCall({ ...row, windowDays: null }), 'watch')
  assert.equal(ledgerCall({ ...row, recurring: false }), 'watch')
  assert.equal(ledgerCall({ ...row, windowDays: null, age: 200 }), 'reread')
  assert.equal(ledgerCall({ ...row, open: false, age: 200 }), 'skip')
})

test('the opening example shows three different calls', () => {
  assert.deepEqual(sampleLedger.map(ledgerCall), ['use', 'watch', 'skip'])
})
