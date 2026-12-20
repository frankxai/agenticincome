#!/usr/bin/env node
/**
 * catalog-check.mjs: Validator, freshness auditor, and JSON compiler for
 * recurring-payer-catalog.csv.
 *
 * Enforces:
 *   - Required 12-column schema + formula-injection defense
 *   - Valid HTTPS primary source URLs and YYYY-MM-DD verification dates
 *   - Explicit non-affiliate alternative per row
 *   - Deterministic actionability (`enroll` | `watch` | `skip`)
 *   - Staleness detection via --max-age-days (default 90)
 *
 * Usage:
 *   node scripts/catalog-check.mjs recurring-payer-catalog.csv [--max-age-days 90] [--export-json programs.json]
 */

import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const EXPECTED_HEADERS = [
  'slug', 'tool_name', 'category', 'program_status', 'commission_terms',
  'recurring_window', 'cookie_days', 'network', 'non_affiliate_alternative',
  'verified_at', 'primary_source_url', 'drift_risk_note',
]

export function parseCsvLine(line) {
  const cells = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  cells.push(current)
  if (inQuotes) throw new Error('Unclosed CSV quote')
  return cells
}

export function deriveActionability(row) {
  if (row.program_status === 'closed-to-new') return 'skip'
  const cookieKnown = /^\d+$/.test(row.cookie_days.trim()) && Number(row.cookie_days) > 0
  const isRecurring = row.recurring_window !== 'one-time'
  if (row.program_status === 'active' && isRecurring && cookieKnown) return 'enroll'
  return 'watch'
}

export function analyzeCatalog(csvText, { asOfDate = new Date().toISOString().slice(0, 10), maxAgeDays = 90 } = {}) {
  const lines = csvText.replace(/\r\n/g, '\n').trimEnd().split('\n').filter(Boolean)
  if (lines.length < 2) throw new Error('CSV must include header and at least one row')
  const header = parseCsvLine(lines[0])
  if (JSON.stringify(header) !== JSON.stringify(EXPECTED_HEADERS)) {
    throw new Error(`Unexpected CSV header: ${header.join(',')}`)
  }

  const errors = []
  const stale = []
  const rows = []
  const asOfMs = Date.parse(asOfDate + 'T00:00:00Z')

  for (let i = 1; i < lines.length; i += 1) {
    const cells = parseCsvLine(lines[i])
    if (cells.length !== header.length) {
      errors.push(`Row ${i}: expected ${header.length} columns, got ${cells.length}`)
      continue
    }
    const row = Object.fromEntries(header.map((col, idx) => [col, cells[idx]]))
    for (const [col, val] of Object.entries(row)) {
      if (/^[=+\-@]/.test(val.trimStart())) {
        errors.push(`Row ${i} (${row.slug}) column ${col} starts with formula prefix`)
      }
    }
    if (!/^https:\/\/[^\s]+$/.test(row.primary_source_url)) {
      errors.push(`Row ${i} (${row.slug}) invalid primary_source_url`)
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.verified_at)) {
      errors.push(`Row ${i} (${row.slug}) invalid verified_at date`)
    } else {
      const ageDays = Math.floor((asOfMs - Date.parse(row.verified_at + 'T00:00:00Z')) / 86_400_000)
      if (ageDays > maxAgeDays) stale.push({ slug: row.slug, verified_at: row.verified_at, ageDays })
    }
    if (row.non_affiliate_alternative.trim().length < 5) {
      errors.push(`Row ${i} (${row.slug}) missing non_affiliate_alternative`)
    }
    const actionability = deriveActionability(row)
    rows.push({ ...row, actionability })
  }

  const summary = {
    total: rows.length,
    enroll: rows.filter((r) => r.actionability === 'enroll').length,
    watch: rows.filter((r) => r.actionability === 'watch').length,
    skip: rows.filter((r) => r.actionability === 'skip').length,
    staleCount: stale.length,
  }

  return { ok: errors.length === 0, errors, stale, summary, rows }
}

if (process.argv[1]?.endsWith('catalog-check.mjs')) {
  const args = process.argv.slice(2)
  const csvArg = args.find((a) => !a.startsWith('--'))
  if (!csvArg) {
    process.stderr.write('Usage: node scripts/catalog-check.mjs <catalog.csv> [--max-age-days N] [--export-json out.json]\n')
    process.exit(2)
  }
  let maxAgeDays = 90
  let exportPath = null
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--max-age-days' && args[i + 1]) maxAgeDays = Number(args[i + 1])
    if (args[i] === '--export-json' && args[i + 1]) exportPath = args[i + 1]
  }
  const report = analyzeCatalog(readFileSync(path.resolve(csvArg), 'utf8'), { maxAgeDays })
  if (exportPath && report.ok) {
    writeFileSync(path.resolve(exportPath), JSON.stringify({ generatedAt: new Date().toISOString(), ...report.summary, programs: report.rows }, null, 2) + '\n')
  }
  process.stdout.write(`Catalog: ${report.summary.total} rows (enroll=${report.summary.enroll}, watch=${report.summary.watch}, skip=${report.summary.skip}, stale>${maxAgeDays}d=${report.summary.staleCount})\n`)
  if (report.stale.length) {
    process.stdout.write(`Re-verify soon: ${report.stale.map((s) => `${s.slug} (${s.verified_at}, ${s.ageDays}d)`).join(', ')}\n`)
  }
  if (!report.ok) {
    for (const err of report.errors) process.stderr.write(`ERROR: ${err}\n`)
    process.exit(1)
  }
}
