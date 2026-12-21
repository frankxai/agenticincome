import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { auditCopy } from '../scripts/claims-guard.mjs'

const PACK_DIR = path.resolve(import.meta.dirname, '..')

test('clean launch fixture passes all 5 Claims Guard gates with zero errors', () => {
  const clean = readFileSync(path.join(PACK_DIR, 'fixtures/clean-launch-page.md'), 'utf8')
  const report = auditCopy(clean, 'fixtures/clean-launch-page.md')
  assert.equal(report.composite, 'PASS', JSON.stringify(report.gates, null, 2))
  assert.equal(report.gates.regulatedClaims.verdict, 'PASS')
  assert.equal(report.gates.citations.verdict, 'PASS')
  assert.equal(report.gates.brandVoice.verdict, 'PASS')
  assert.equal(report.gates.aiSlopAndTrust.verdict, 'PASS')
  assert.equal(report.gates.structure.verdict, 'PASS')
})

test('failing launch fixture triggers Gate 1-5 violations deterministically', () => {
  const failing = readFileSync(path.join(PACK_DIR, 'fixtures/failing-launch-page.md'), 'utf8')
  const report = auditCopy(failing, 'fixtures/failing-launch-page.md')
  assert.equal(report.composite, 'FAIL')
  assert.equal(report.gates.regulatedClaims.verdict, 'FAIL')
  assert.equal(report.gates.citations.verdict, 'FAIL')
  assert.notEqual(report.gates.brandVoice.verdict, 'PASS')
  assert.equal(report.gates.aiSlopAndTrust.verdict, 'FAIL')
  assert.notEqual(report.gates.structure.verdict, 'PASS')
})

test('Gate 1 blocks medical, financial guarantee, and unsubstantiated green claims', () => {
  const sample = [
    '# Product brief',
    'Our system offers guaranteed returns with 100% sustainable infrastructure that heals fatigue.',
    'See [documentation](https://example.com) to get started.',
  ].join('\n')
  const report = auditCopy(sample, 'sample.md')
  const rules = new Set(report.gates.regulatedClaims.findings.map((f) => f.rule))
  assert.equal(report.composite, 'FAIL')
  assert.ok(rules.has('medical-claim'))
  assert.ok(rules.has('financial-guarantee'))
  assert.ok(rules.has('unsubstantiated-green'))
})

test('referral URL query strings do not count as an affiliate disclosure', () => {
  const undisclosed = ['# Tools', 'Get [the tool](https://example.com/?affiliate=partner).'].join('\n')
  const report = auditCopy(undisclosed, 'undisclosed.md')
  const rules = report.gates.aiSlopAndTrust.findings.map((f) => f.rule)
  assert.ok(rules.includes('undisclosed-affiliate'), 'a referral URL alone must trigger the disclosure finding')

  const disclosed = [
    '# Tools',
    'Disclosure: this page contains an affiliate link.',
    'Get [the tool](https://example.com/?affiliate=partner).',
  ].join('\n')
  const clear = auditCopy(disclosed, 'disclosed.md')
  const clearRules = clear.gates.aiSlopAndTrust.findings.map((f) => f.rule)
  assert.equal(clearRules.includes('undisclosed-affiliate'), false, 'readable disclosure copy must clear the finding')
})

test('navigation links do not satisfy the citation gate for a statistic', () => {
  const sample = ['# Build faster', 'Our tool is 50% faster. Get [started](/signup).'].join('\n')
  const report = auditCopy(sample, 'nav-link.md')
  const rules = report.gates.citations.findings.map((f) => f.rule)
  assert.ok(rules.includes('uncited-statistic'), 'a relative CTA link must not count as a citation')

  const sourced = [
    '# Build faster',
    'Our tool is 50% faster ([benchmark](https://example.com/benchmark)). Get [started](/signup).',
  ].join('\n')
  const cleared = auditCopy(sourced, 'sourced.md')
  assert.equal(
    cleared.gates.citations.findings.some((f) => f.rule === 'uncited-statistic'),
    false,
    'an external source URL must still clear the citation gate',
  )
})

test('every uncited statistic on one line is counted', () => {
  const one = auditCopy('# Claims\nOur tool is 50% faster.', 'one-stat.md')
  assert.equal(one.gates.citations.verdict, 'WARN')
  const two = auditCopy('# Claims\nOur tool is 50% faster and delivers 30% more output.', 'two-stats.md')
  const findings = two.gates.citations.findings.filter((f) => f.rule === 'uncited-statistic')
  assert.equal(findings.length, 2)
  assert.equal(two.gates.citations.verdict, 'FAIL')
})

test('citations anywhere in the same section count even after a blank line', () => {
  const sample = [
    '# Benchmarks',
    'Our tool is 50% faster.',
    '',
    'Source: [Benchmark results](https://example.com/benchmarks).',
  ].join('\n')
  const report = auditCopy(sample, 'section-cite.md')
  assert.equal(
    report.gates.citations.findings.some((f) => f.rule === 'uncited-statistic'),
    false,
    'a source later in the same section must clear the statistic',
  )

  const otherSection = [
    '# Benchmarks',
    'Our tool is 50% faster.',
    '',
    '## Pricing',
    'See [pricing](https://example.com/pricing).',
  ].join('\n')
  const splitReport = auditCopy(otherSection, 'other-section.md')
  assert.equal(
    splitReport.gates.citations.findings.some((f) => f.rule === 'uncited-statistic'),
    true,
    'a link under another heading must not count for the statistic section',
  )
})

test('the CLI exits nonzero when a directory contains no supported files', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'claims-guard-empty-'))
  try {
    const result = spawnSync(
      process.execPath,
      [path.join(PACK_DIR, 'scripts/claims-guard.mjs'), dir, '--strict', '--json'],
      { encoding: 'utf8' },
    )
    assert.equal(result.status, 2)
    const payload = JSON.parse(result.stdout)
    assert.equal(payload.ok, false)
    assert.equal(payload.checked, 0)
    assert.equal(payload.error, 'no_supported_files')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
