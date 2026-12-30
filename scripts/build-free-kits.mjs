#!/usr/bin/env node
/**
 * Zips products/<slug>/kit into public/downloads/<slug>.zip and records the
 * result in products/free-kits.json. Needs the `zip` command.
 * The kits also carry fixes made here on 30 December 2026 to the claims check, its GitHub workflow, the decision check,
 * the audio tools and the prompt generator. Keep them until the source commit has them.
 * Update a kit: copy its files from the source commit, change `commit` below, run this,
 * then scripts/build-pack-manifests.mjs.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const SOURCES = {
  'claims-guard-pack': { source: 'frankxai/agentic-business-os', commit: 'ba404c30d0d3aff49586a1257b2e441f005aaf6e' },
  'abos-pack-bundle': { source: 'frankxai/agentic-business-os', commit: 'ba404c30d0d3aff49586a1257b2e441f005aaf6e' },
  'vibe-os-pack': { source: 'frankxai/vibe-os', commit: 'dcc76c975f2ad03a64734a3f60e3ad046679792d' },
}
// A fixed date keeps the archive byte-identical between runs.
const STAMP = new Date('2026-12-30T00:00:00Z')

const kits = Object.entries(SOURCES).map(([slug, origin]) => {
  const temp = mkdtempSync(path.join(tmpdir(), 'kit-'))
  cpSync(path.join('products', slug, 'kit'), path.join(temp, slug), { recursive: true })
  const files = readdirSync(path.join(temp, slug), { recursive: true }).map(String)
    .filter((file) => statSync(path.join(temp, slug, file)).isFile()).sort()
  for (const file of files) utimesSync(path.join(temp, slug, file), STAMP, STAMP)
  const target = path.resolve('public/downloads', `${slug}.zip`)
  rmSync(target, { force: true })
  execFileSync('zip', ['-X', '-q', '-D', target, ...files.map((file) => `${slug}/${file}`)], { cwd: temp, env: { ...process.env, TZ: 'UTC' } })
  rmSync(temp, { recursive: true, force: true })
  const bytes = readFileSync(target)
  return { slug, ...origin, download: `/downloads/${slug}.zip`, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), files }
})

writeFileSync('products/free-kits.json', `${JSON.stringify({ kits }, null, 2)}\n`)
console.log(kits.map((kit) => `${kit.slug}: ${kit.files.length} files, ${kit.bytes} bytes`).join('\n'))
