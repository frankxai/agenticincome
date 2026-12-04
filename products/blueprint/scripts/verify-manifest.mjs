#!/usr/bin/env node
/**
 * verify-manifest.mjs: Cross-platform integrity checker for the
 * Agentic Income Operating Desk Blueprint (v4.0).
 *
 * Reads MANIFEST.json in the package root (or via --manifest <path>), checks
 * that every deliverable exists on disk, uses LF line endings for cross-platform
 * digest parity, and matches exact byte length, line count, and SHA-256 hash.
 *
 * Usage:
 *   node scripts/verify-manifest.mjs
 *   node scripts/verify-manifest.mjs --manifest ./MANIFEST.json --json
 */

import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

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
    const text = bytesBuf.toString('utf8')
    const hasCrlf = text.includes('\r\n')
    const actualLines = countLines(text)
    const actualSha = createHash('sha256').update(bytesBuf).digest('hex')
    const issues = []
    if (actualBytes !== entry.bytes) issues.push(`bytes ${actualBytes} !== ${entry.bytes}`)
    if (actualLines !== entry.lines) issues.push(`lines ${actualLines} !== ${entry.lines}`)
    if (actualSha !== entry.sha256) issues.push(`sha256 mismatch`)
    if (hasCrlf) issues.push('contains CRLF line endings')
    const ok = issues.length === 0
    if (!ok) failures += 1
    results.push({
      filename: entry.filename,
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
        process.stdout.write(`OK    ${row.sha256.slice(0, 12)}  ${row.filename} (${row.bytes} B, ${row.lines} L)\n`)
      } else {
        process.stderr.write(`FAIL  ${row.filename}: ${row.issues?.join('; ') || row.reason}\n`)
      }
    }
    process.stdout.write(`\n${report.ok ? 'PASS' : 'FAIL'}: ${report.checked - report.failures}/${report.checked} deliverables verified (${report.productId} v${report.version}).\n`)
  }
  process.exit(report.ok ? 0 : 1)
}
