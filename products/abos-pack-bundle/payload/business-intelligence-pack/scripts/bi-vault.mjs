#!/usr/bin/env node
/**
 * bi-vault.mjs: Zero-dependency validator for Agentic Business OS decision records
 * and compounding business memory (packs/business-intelligence-pack/SKILL.md).
 *
 * Usage:
 *   node scripts/bi-vault.mjs <decision-or-dir...> [--max-age-days 90] [--json]
 */

import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

const ISO_DATE_RX = /\b(20\d{2}-\d{2}-\d{2})\b/

export function checkDecisionRecord(text, filename = 'decision.md', asOfIso = new Date().toISOString().slice(0, 10), maxAgeDays = 90) {
  const errors = []
  const warnings = []

  if (!/^#\s+\S/m.test(text)) errors.push(`${filename}: missing title heading`)

  const dateMatch = text.match(/\*\*Date:\*\*\s*(20\d{2}-\d{2}-\d{2})/i) || text.match(/^date:\s*(20\d{2}-\d{2}-\d{2})/im) || text.match(ISO_DATE_RX)
  if (!dateMatch) {
    errors.push(`${filename}: missing absolute YYYY-MM-DD date`)
  } else {
    const [year, month, day] = dateMatch[1].split('-').map(Number)
    const parsed = new Date(Date.UTC(year, month - 1, day))
    const validCalendarDate =
      parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day
    if (!validCalendarDate) {
      errors.push(`${filename}: invalid calendar date ${dateMatch[1]}`)
    } else {
      const ageDays = Math.floor((new Date(asOfIso).getTime() - parsed.getTime()) / 86_400_000)
      if (ageDays > maxAgeDays) {
        warnings.push(`${filename}: entry dated ${dateMatch[1]} is ${ageDays}d old (>${maxAgeDays}d review threshold)`)
      }
    }
  }

  if (!/##\s+Decision/i.test(text)) errors.push(`${filename}: missing "## Decision" section`)
  if (!/##\s+(?:Why|Rationale)/i.test(text)) warnings.push(`${filename}: missing "## Why" rationale section`)
  if (/(?:sk_live_|ghp_|AIzaSy|-----BEGIN [A-Z ]+PRIVATE KEY-----)/.test(text)) {
    errors.push(`${filename}: potential secret literal detected (secrets are prohibited in business memory)`)
  }

  return { filename, ok: errors.length === 0, errors, warnings }
}

function isMain() {
  return Boolean(process.argv[1]) && path.basename(process.argv[1]) === 'bi-vault.mjs'
}

if (isMain()) {
  const args = process.argv.slice(2)
  const asJson = args.includes('--json')
  const targets = []
  let maxAgeDays = 90
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i]
    if (arg === '--json') continue
    if (arg === '--max-age-days' || arg.startsWith('--max-age-days=')) {
      const raw = arg === '--max-age-days' ? args[++i] : arg.slice('--max-age-days='.length)
      if (!/^\d+$/.test(raw ?? '')) {
        process.stderr.write('--max-age-days requires a non-negative integer\n')
        process.exit(2)
      }
      maxAgeDays = Number(raw)
      continue
    }
    if (arg.startsWith('--')) continue
    targets.push(arg)
  }
  if (targets.length === 0) {
    process.stderr.write('Usage: node scripts/bi-vault.mjs <file-or-dir...> [--max-age-days 90] [--json]\n')
    process.exit(2)
  }

  const files = []
  for (const t of targets) {
    const abs = path.resolve(t)
    const st = statSync(abs)
    if (st.isFile()) files.push(abs)
    else if (st.isDirectory()) {
      for (const e of readdirSync(abs, { withFileTypes: true })) {
        if (e.isFile() && e.name.endsWith('.md')) files.push(path.join(abs, e.name))
      }
    }
  }

  if (files.length === 0) {
    if (asJson) {
      process.stdout.write(JSON.stringify({ ok: false, checked: 0, error: 'no_supported_files', results: [] }, null, 2) + '\n')
    } else {
      process.stderr.write('No decision records found (.md). Nothing was audited.\n')
    }
    process.exit(2)
  }

  const today = new Date().toISOString().slice(0, 10)
  const results = files.map((f) => checkDecisionRecord(readFileSync(f, 'utf8'), path.basename(f), today, maxAgeDays))
  const ok = results.every((r) => r.ok)

  if (asJson) {
    process.stdout.write(JSON.stringify({ ok, checked: results.length, results }, null, 2) + '\n')
  } else {
    for (const r of results) {
      process.stdout.write(`${r.ok ? 'PASS' : 'FAIL'}  ${r.filename}\n`)
      for (const e of r.errors) process.stderr.write(`  ERROR: ${e}\n`)
      for (const w of r.warnings) process.stdout.write(`  WARN:  ${w}\n`)
    }
  }
  process.exit(ok ? 0 : 1)
}
