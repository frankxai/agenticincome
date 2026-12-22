import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { auditDesignContractPair } from '../design-contract-pack/scripts/check-design-contract.mjs'
import { checkDecisionRecord } from '../business-intelligence-pack/scripts/bi-vault.mjs'
import { checkWeeklyNote } from '../weekly-rhythm-pack/scripts/weekly-rhythm.mjs'
import { verifyManifest } from '../scripts/abos-check.mjs'

test('design contract validator requires hex tokens, heading, and explicit refusal list', () => {
  const bad = auditDesignContractPair('Colors: blue and white', 'Make it sleek')
  assert.equal(bad.ok, false)
  assert.ok(bad.errors.length >= 2)

  const good = auditDesignContractPair(
    '# Studio Design\n- Surface: #0a0a0b\n- Accent: #10b981\n- Font: Inter & JetBrains Mono',
    '# Taste\n## Reference brands\nLinear, Stripe.\n## What we refuse\nNo rainbow gradients.'
  )
  assert.equal(good.ok, true, JSON.stringify(good.errors))
})

test('bi-vault validates decision structure, detects staleness, and blocks leaked secrets', () => {
  const valid = checkDecisionRecord(
    '# 0001 - Use Polar as Merchant of Record\n**Date:** 2026-11-28 · **Status:** Ratified\n\n## Decision\nRoute EU tax through Polar.\n\n## Why\nReduces billing compliance burden.',
    '0001.md',
    '2026-12-04'
  )
  assert.equal(valid.ok, true)
  assert.equal(valid.warnings.length, 0)

  const stale = checkDecisionRecord(
    '# 0000 - Old Note\n**Date:** 2026-01-01\n\n## Decision\nTest.\n\n## Why\nOld.',
    '0000.md',
    '2026-12-04',
    90
  )
  assert.equal(stale.ok, true)
  assert.equal(stale.warnings.length, 1)

  const secretLeak = checkDecisionRecord(
    '# 0002 - Bad\n**Date:** 2026-12-04\n\n## Decision\nsk_live_1234567890abcdef',
    '0002.md',
    '2026-12-04'
  )
  assert.equal(secretLeak.ok, false)
})

test('weekly-rhythm enforces max 3 Monday items and checks Friday review structure', () => {
  const fourItems = checkWeeklyNote(
    '# Week 49 Plan\n- One\n- Two\n- Three\n- Four',
    '2026-W49-plan.md'
  )
  assert.equal(fourItems.ok, false)

  const threeGood = checkWeeklyNote(
    '# Week 49 Plan\n- Ship claims-guard CLI (done when tests pass)\n- Post waitlist PR\n- Audit conversion copy (evidence: PR link)',
    '2026-W49-plan.md'
  )
  assert.equal(threeGood.ok, true)

  const review = checkWeeklyNote(
    '# Week 49 Review\n## What moved\nMerged 10 PRs.\n## Stalled\nWaiting on Polar approval.\n## What we learned\nBuyers need runnable CLIs.',
    '2026-W49-review.md'
  )
  assert.equal(review.ok, true)
  assert.equal(review.mode, 'friday-review')
})

test('abos-check verifies packs/MANIFEST.json integrity cleanly', () => {
  const report = verifyManifest(path.resolve(import.meta.dirname, '..', 'MANIFEST.json'))
  assert.equal(report.ok, true, JSON.stringify(report.results.filter((r) => !r.ok)))
  assert.ok(report.checked >= 18)
})

test('bi-vault CLI consumes --max-age-days instead of treating its value as a file target', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'bi-vault-age-'))
  try {
    writeFileSync(
      path.join(dir, '0001-old.md'),
      '# 0001 - Old decision\n**Date:** 2020-01-01\n\n## Decision\nRoute tax through the provider.\n\n## Why\nKeeps records tidy.\n',
      'utf8',
    )
    const cli = path.resolve(import.meta.dirname, '../business-intelligence-pack/scripts/bi-vault.mjs')
    const spaced = spawnSync(process.execPath, [cli, dir, '--max-age-days', '1', '--json'], { encoding: 'utf8' })
    assert.equal(spaced.status, 0, spaced.stderr)
    const parsed = JSON.parse(spaced.stdout)
    assert.equal(parsed.ok, true)
    assert.equal(parsed.checked, 1)
    assert.match(parsed.results[0].warnings.join(' '), />1d review threshold/)

    const equals = spawnSync(process.execPath, [cli, dir, '--max-age-days=1', '--json'], { encoding: 'utf8' })
    assert.equal(equals.status, 0, equals.stderr)
    assert.match(JSON.parse(equals.stdout).results[0].warnings.join(' '), />1d review threshold/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('bi-vault CLI fails closed when no decision records are found', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'bi-vault-empty-'))
  try {
    const cli = path.resolve(import.meta.dirname, '../business-intelligence-pack/scripts/bi-vault.mjs')
    const result = spawnSync(process.execPath, [cli, dir, '--json'], { encoding: 'utf8' })
    assert.equal(result.status, 2)
    const payload = JSON.parse(result.stdout)
    assert.equal(payload.ok, false)
    assert.equal(payload.checked, 0)
    assert.equal(payload.error, 'no_supported_files')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('design-contract accepts only valid three, four, six or eight digit hex colors', () => {
  const taste = '# Taste\n## What we refuse\nNo clutter.'
  for (const bad of ['#12345', '#1234567']) {
    const report = auditDesignContractPair(`# Studio\n- Accent: ${bad}`, taste)
    assert.equal(report.ok, false, `${bad} must be rejected`)
    assert.match(report.errors.join(' '), /hex color token/)
  }
  for (const good of ['#fff', '#ffff', '#123456', '#12345678']) {
    const report = auditDesignContractPair(`# Studio\n- Accent: ${good}\n- Surface: #0a0a0b`, taste)
    assert.equal(report.ok, true, `${good} should be accepted: ${JSON.stringify(report.errors)}`)
  }
})

test('bi-vault rejects impossible calendar dates instead of skipping freshness', () => {
  const bad = checkDecisionRecord(
    '# 0003 - Bad date\n**Date:** 2026-13-01\n\n## Decision\nDo a thing.\n\n## Why\nBecause.\n',
    '0003.md',
  )
  assert.equal(bad.ok, false)
  assert.match(bad.errors.join(' '), /invalid calendar date 2026-13-01/)
})

test('weekly-rhythm counts top-level outcomes and attaches nested evidence', () => {
  const plan = [
    '# Week 50 Plan',
    '- Ship the pack',
    '  - done when: tests pass',
    '- Publish the notes',
    '  - evidence: PR link',
    '- Review the metrics',
    '  - done when: dashboard updated',
  ].join('\n')
  const report = checkWeeklyNote(plan, '2026-W50-plan.md')
  assert.equal(report.itemCount, 3)
  assert.equal(report.ok, true)
  assert.equal(report.warnings.length, 0)
})

test('weekly-rhythm validates Friday reflection sections instead of incidental keywords', () => {
  const incomplete = '# Week 50 Review\n## What moved\nShipped customer-facing fixes.\n## What stalled\nNo blockers.'
  const report = checkWeeklyNote(incomplete, '2026-W50-review.md')
  assert.equal(report.mode, 'friday-review')
  assert.equal(report.ok, false)
  assert.match(report.errors.join(' '), /what we learned/i)

  const complete = '# Week 50 Review\n## What moved\nShipped a verified fix.\n## Stalled\nNone.\n## What we learned\nBuyers want evidence.'
  assert.equal(checkWeeklyNote(complete, '2026-W50-review.md').ok, true)

  const documented = [
    '# Week 51 Review',
    '## What moved',
    'Shipped a verified fix.',
    '## What stalled',
    'Waiting on review.',
    '## What did you learn about the customer or market?',
    'Buyers want evidence.',
  ].join('\n')
  assert.equal(checkWeeklyNote(documented, '2026-W51-review.md').ok, true)
})
