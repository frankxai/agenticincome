#!/usr/bin/env node
/**
 * Record a new Blueprint edition here without publishing it.
 *
 *   node scripts/sync-blueprint-edition.mjs ../agenticincome-paid/products/operating-desk
 *
 * Writes the name, size and SHA-256 of every paid file to products/blueprint/paid-hashes.json, and a
 * short opening of each file listed in catalog.json `delivery.files`. The files themselves stay private.
 * Run `node scripts/build-pack-manifests.mjs` afterwards.
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const source = process.argv[2]
if (!source) throw new Error('Name the folder that holds the paid edition.')
const root = process.cwd()
const { files: sampled } = JSON.parse(readFileSync(path.join(root, 'products/catalog.json'), 'utf8'))
  .products.find(({ id }) => id === 'blueprint').delivery
const edition = readFileSync(path.join(source, 'CHANGELOG.md'), 'utf8').match(/^## (\d+\.\d+\.\d+)/m)[1]

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const abs = path.join(dir, entry.name)
  if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : walk(abs)
  return [path.relative(source, abs).split(path.sep).join('/')]
})
const linesOf = (text) => {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  if (lines.at(-1) === '') lines.pop()
  return lines
}

const all = walk(source).sort().map((rel) => {
  const bytes = readFileSync(path.join(source, rel))
  return { path: rel, sha256: sha(bytes), bytes: bytes.length }
})
const previews = path.join(root, 'products/blueprint/previews')
rmSync(previews, { recursive: true, force: true })
mkdirSync(previews)

const files = sampled.map((rel) => {
  const raw = readFileSync(path.join(source, rel), 'utf8')
  const lines = linesOf(raw)
  const sample = []
  for (const line of lines) {
    const next = [...sample, line]
    const full = next.length > (rel.endsWith('.csv') ? 3 : 14) || next.length >= lines.length * 0.35 ||
      Buffer.byteLength(next.join('\n')) >= Buffer.byteLength(raw) * 0.35
    if (full) break
    sample.push(line)
  }
  while (sample.length && !sample.at(-1).trim()) sample.pop()
  writeFileSync(path.join(root, previewPath(rel)), `${sample.join('\n')}\n`)
  return { path: rel, sha256: sha(raw), bytes: Buffer.byteLength(raw), lines: lines.length }
})
writeFileSync(path.join(root, 'products/blueprint/paid-hashes.json'), `${JSON.stringify({ schema_version: 2, edition, files, all }, null, 2)}\n`)
console.log(`Edition ${edition}: ${all.length} files recorded, ${files.length} openings written.`)

/** Keep in step with blueprintPreviewPath in build-pack-manifests.mjs. */
function previewPath(rel) {
  return `products/blueprint/previews/${rel.replaceAll('/', '--')}.preview`
}
