#!/usr/bin/env node
/**
 * verify-manifest.mjs: Cross-platform integrity checker for the
 * GenCreator Studio & Income Kit (v4.2).
 *
 * Reads MANIFEST.json in the package root (or via --manifest <path>), checks
 * that every deliverable exists on disk and matches exact byte length and
 * SHA-256 hash. Text files also enforce LF line endings and exact line counts;
 * binary deliverables ("encoding": "binary", e.g. .xlsx, .pdf) verify bytes
 * and sha256 without UTF-8 or CRLF checks.
 *
 * Usage:
 *   node scripts/verify-manifest.mjs
 *   node scripts/verify-manifest.mjs --manifest ./MANIFEST.json --json
 */

import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

const BINARY_EXTS = new Set(['.xlsx', '.pdf', '.zip', '.png', '.jpg', '.webp'])

function parseArgs(argv) {
  let manifestPath = null
  let asJson = false
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--manifest' && argv[i + 1]) {
      manifestPath = argv[i + 1]
      i += 1
    } else if (argv[i] === '--json') {
      asJson = true
    }
  }
  return { manifestPath, asJson }
}

function resolveFile(manifestDir, entry) {
  const localRelative = entry.path.replace(/^products\/blueprint\//, '')
  const candidates = [
    path.join(manifestDir, localRelative),
    path.join(manifestDir, entry.filename),
    path.resolve(process.cwd(), entry.path),
  ]
  return candidates.find((candidate) => existsSync(candidate)) ?? null
}

function countLines(text) {
  const lines = text.split('\n')
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop()
  return lines.length
}

function isBinaryEntry(entry) {
  if (entry.encoding === 'binary') return true
  if (entry.encoding === 'utf-8' || entry.encoding === 'text') return false
  return BINARY_EXTS.has(path.extname(entry.filename).toLowerCase())
}

export function verifyManifest(manifestFilePath) {
  const resolved = path.resolve(manifestFilePath)
  const manifestDir = path.dirname(resolved)
  const manifest = JSON.parse(readFileSync(resolved, 'utf8'))
  const results = []
  let failures = 0

  for (const entry of manifest.files) {
    const filePath = resolveFile(manifestDir, entry)
    if (!filePath) {
      failures += 1
      results.push({ filename: entry.filename, ok: false, reason: 'missing file on disk' })
      continue
    }
    const bytesBuf = readFileSync(filePath)
    const actualBytes = statSync(filePath).size
    const actualSha = createHash('sha256').update(bytesBuf).digest('hex')
    const binary = isBinaryEntry(entry)
    const issues = []

    if (actualBytes !== entry.bytes) issues.push(`bytes ${actualBytes} !== ${entry.bytes}`)
    if (actualSha !== entry.sha256) issues.push('sha256 mismatch')

    let actualLines = null
    if (!binary) {
      const text = bytesBuf.toString('utf8')
      const hasCrlf = text.includes('\r\n')
      actualLines = countLines(text)
      if (typeof entry.lines === 'number' && actualLines !== entry.lines) {
        issues.push(`lines ${actualLines} !== ${entry.lines}`)
      }
      if (hasCrlf) issues.push('contains CRLF line endings')
    }

    const ok = issues.length === 0
    if (!ok) failures += 1
    results.push({
      filename: entry.filename,
      encoding: binary ? 'binary' : 'utf-8',
      ok,
      bytes: actualBytes,
      lines: actualLines,
      sha256: actualSha,
      issues,
    })
  }

  return {
    ok: failures === 0,
    productId: manifest.productId,
    version: manifest.version,
    checked: results.length,
    failures,
    results,
  }
}

if (import.meta.url === new URL(process.argv[1], 'file://').href || process.argv[1]?.endsWith('verify-manifest.mjs')) {
  const { manifestPath, asJson } = parseArgs(process.argv.slice(2))
  const defaultManifest = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', 'MANIFEST.json')
  const target = manifestPath ?? (existsSync(defaultManifest) ? defaultManifest : path.resolve('MANIFEST.json'))
  const report = verifyManifest(target)
  if (asJson) {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n')
  } else {
    for (const row of report.results) {
      if (row.ok) {
        const meta = row.encoding === 'binary' ? `${row.bytes} B, binary` : `${row.bytes} B, ${row.lines} L`
        process.stdout.write(`OK    ${row.sha256.slice(0, 12)}  ${row.filename} (${meta})\n`)
      } else {
        process.stderr.write(`FAIL  ${row.filename}: ${row.issues?.join('; ') || row.reason}\n`)
      }
    }
    process.stdout.write(`\n${report.ok ? 'PASS' : 'FAIL'}: ${report.checked - report.failures}/${report.checked} deliverables verified (${report.productId} v${report.version}).\n`)
  }
  process.exit(report.ok ? 0 : 1)
}
