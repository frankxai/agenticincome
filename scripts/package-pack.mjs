#!/usr/bin/env node
/**
 * Deterministic packager for cross-repo packs whose source is MIT-licensed and
 * public in a sibling repository.
 *
 * For every configured pack it reads the vendored payload tree under
 * products/<id>/payload/ and writes:
 *
 *   products/<id>/release/<archiveName>   stored (uncompressed) zip, entries
 *                                         sorted by path, fixed 1980-01-01
 *                                         timestamp, no extra fields
 *   products/<id>/MANIFEST.json           per-file bytes + SHA-256, archive
 *                                         bytes + SHA-256, upstream commit
 *
 * Usage:
 *   node scripts/package-pack.mjs                 build every configured pack
 *   node scripts/package-pack.mjs <pack-id>       build one pack
 *   node scripts/package-pack.mjs --check         verify manifests, payloads,
 *                                                 and the committed archive bytes
 *
 * Zero dependencies: only node: builtins, so CI and any laptop can rebuild.
 */

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export const PACKS = {
  'claims-guard-pack': {
    name: 'Claims Guard Pack',
    version: '0.2.0',
    license: 'MIT',
    upstream: {
      repo: 'https://github.com/frankxai/agentic-business-os',
      path: 'packs/claims-guard-pack',
      commit: 'ba404c30d0d3aff49586a1257b2e441f005aaf6e',
    },
    archiveName: 'claims-guard-pack-v0.2.0.zip',
    payloadDir: 'products/claims-guard-pack/payload',
    releaseDir: 'products/claims-guard-pack/release',
    manifestPath: 'products/claims-guard-pack/MANIFEST.json',
    patches: [
      'scripts/claims-guard.mjs: undisclosed-affiliate check reads readable copy only, so referral query strings such as ?affiliate= no longer count as a disclosure (regression test added).',
      'scripts/claims-guard.mjs: the CLI exits 2 with error no_supported_files when a target yields no .md, .mdx, or .txt files (regression test added).',
      'scripts/claims-guard.mjs: Gate 2 counts only external source URLs or named source markers as citations, so relative navigation links like [started](/signup) no longer satisfy the citation gate (regression test added).',
    ],
    verification: [
      'node scripts/package-pack.mjs --check',
      'node --test products/claims-guard-pack/payload/tests/claims-guard.test.mjs',
      'node products/claims-guard-pack/payload/scripts/claims-guard.mjs products/claims-guard-pack/payload/fixtures/clean-launch-page.md --strict',
      'node products/claims-guard-pack/payload/scripts/claims-guard.mjs products/claims-guard-pack/payload/fixtures/failing-launch-page.md --strict',
    ],
  },
  'vibe-os-pack': {
    name: 'Vibe OS Pack',
    version: 'snapshot-dcc76c9',
    license: 'FSL-1.1-ALv2',
    upstream: {
      repo: 'https://github.com/frankxai/vibe-os',
      path: '.',
      commit: 'dcc76c975f2ad03a64734a3f60e3ad046679792d',
    },
    archiveName: 'vibe-os-pack.zip',
    payloadDir: 'products/vibe-os-pack/payload',
    releaseDir: 'products/vibe-os-pack/release',
    manifestPath: 'products/vibe-os-pack/MANIFEST.json',
    patches: [
      'tools/vibe-os-mixer.py: passes stereo music arrays to mix_audio unchanged instead of flattening to the left channel, decodes 8-bit PCM WAV as unsigned samples while reserving int32 handling for 4-byte PCM, and removes the temporary WAV after MP3 conversion on both success and failure.',
      'tools/vibe-prompt-generator.py: reuses the key selected for the music prompt in the returned key field so JSON and prompt agree, and implements the advertised --custom mode (--bpm, --key, --mood) with valid help examples.',
      'tools/frequency-generator-pro.py: generate_binaural accepts and forwards the selected harmonics profile (none, warm, bright, natural) instead of hard-coding warm; explicit --duration overrides session preset durations; --noise layers pink or brown noise on named, preset, solfeggio, and isochronic outputs; 24-bit PCM is packed vectorized through pack_24bit_pcm instead of per-sample byte joins.',
      'tools/frequency-generator.py: the --solfeggio all and --chakra sequence helpers forward the requested --amplitude to every generated tone.',
    ],
    verification: [
      'node scripts/package-pack.mjs --check',
      'python3 -B products/vibe-os-pack/payload/tools/vibe-prompt-generator.py --state deep_focus --json',
      'python3 -B -c "import ast,sys,pathlib; [ast.parse(p.read_text(encoding=\'utf-8\')) for p in pathlib.Path(\'products/vibe-os-pack/payload/tools\').glob(\'*.py\')]"',
    ],
  },
  'abos-pack-bundle': {
    name: 'Agentic Business OS Pack Bundle',
    version: '0.2.0',
    license: 'MIT',
    upstream: {
      repo: 'https://github.com/frankxai/agentic-business-os',
      path: 'packs',
      commit: 'ba404c30d0d3aff49586a1257b2e441f005aaf6e',
    },
    archiveName: 'abos-pack-bundle-v0.2.0.zip',
    payloadDir: 'products/abos-pack-bundle/payload',
    releaseDir: 'products/abos-pack-bundle/release',
    manifestPath: 'products/abos-pack-bundle/MANIFEST.json',
    patches: [
      'claims-guard-pack/scripts/claims-guard.mjs: carries the standalone Claims Guard fixes (readable-copy affiliate disclosure check; exit 2 when no supported files are found; Gate 2 citations require an external source URL or named source marker).',
      'claims-guard-pack/tests/claims-guard.test.mjs: regression tests for the standalone Claims Guard fixes including the citation-gate navigation-link case.',
      'business-intelligence-pack/scripts/bi-vault.mjs: parses --max-age-days (space or = form), forwards the threshold to checkDecisionRecord, exits 2 with no_supported_files when no records are found, and rejects impossible calendar dates as validation errors instead of bypassing freshness.',
      'tests/bundle.test.mjs: CLI regression tests for --max-age-days parsing, the empty-directory fail-closed behavior, invalid calendar dates, and Friday-review section validation.',
      'weekly-rhythm-pack/scripts/weekly-rhythm.mjs: Friday review validation reads the moved, stalled and learned sections independently so incidental keywords in other sections cannot satisfy missing reflections; Monday plans count only top-level outcome bullets while attaching indented evidence to their parent (regression tests added).',
      'MANIFEST.json: regenerated with payload/scripts/abos-check.mjs --build-manifest after the patches so the bundle verifier passes.',
    ],
    verification: [
      'node scripts/package-pack.mjs --check',
      'node products/abos-pack-bundle/payload/scripts/abos-check.mjs --verify-manifest',
      'node --test products/abos-pack-bundle/payload/tests/bundle.test.mjs',
      'node --test products/abos-pack-bundle/payload/claims-guard-pack/tests/claims-guard.test.mjs',
    ],
  },
  'private-intel': {
    name: 'Private Intel',
    version: '2026-06',
    license: 'Personal subscription',
    upstream: {
      repo: 'https://github.com/frankxai/agenticincome',
      path: 'products/private-intel',
      commit: 'ad0e443f0002d2e9d3f1e8f90126f71e12107fa9',
    },
    archiveName: 'private-intel-2026-06-BRIEF.zip',
    payloadDir: 'products/private-intel/payload',
    releaseDir: 'products/private-intel/release',
    manifestPath: 'products/private-intel/MANIFEST.json',
    patches: [],
    verification: [
      'node scripts/package-pack.mjs --check',
    ],
  },
  'agent-team-pro': {
    name: 'Agent Team Pro',
    version: '0.1.0',
    license: 'Personal license + 12 months updates',
    upstream: {
      repo: 'https://github.com/frankxai/agenticincome',
      path: 'products/agent-team-pro/payload',
      commit: 'ad0e443f0002d2e9d3f1e8f90126f71e12107fa9',
    },
    archiveName: 'agent-team-pro-v0.1.0.zip',
    payloadDir: 'products/agent-team-pro/payload',
    releaseDir: 'products/agent-team-pro/release',
    manifestPath: 'products/agent-team-pro/MANIFEST.json',
    patches: [],
    verification: [
      'node scripts/package-pack.mjs --check',
      'node --test tests/packaging.test.mjs',
    ],
  },
}

const DOS_TIME = 0
const DOS_DATE = 0x0021 // 1980-01-01

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buffer) {
  let crc = 0xffffffff
  for (let i = 0; i < buffer.length; i++) crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex')
}

export function walkFiles(dir, prefix = '') {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name
    const abs = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkFiles(abs, rel))
    else if (entry.isFile()) out.push(rel)
  }
  return out
}

/** Build a deterministic stored ZIP archive from [{ path, data }]. */
export function buildStoredZip(entries) {
  const sorted = [...entries].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
  const localParts = []
  const centralParts = []
  let offset = 0

  for (const entry of sorted) {
    const name = Buffer.from(entry.path, 'utf8')
    const data = entry.data
    const crc = crc32(data)

    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x0800, 6) // UTF-8 names
    local.writeUInt16LE(0, 8) // stored
    local.writeUInt16LE(DOS_TIME, 10)
    local.writeUInt16LE(DOS_DATE, 12)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(data.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(name.length, 26)
    local.writeUInt16LE(0, 28)

    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x0800, 8)
    central.writeUInt16LE(0, 10)
    central.writeUInt16LE(DOS_TIME, 12)
    central.writeUInt16LE(DOS_DATE, 14)
    central.writeUInt32LE(crc, 16)
    central.writeUInt32LE(data.length, 20)
    central.writeUInt32LE(data.length, 24)
    central.writeUInt16LE(name.length, 28)
    central.writeUInt16LE(0, 30)
    central.writeUInt16LE(0, 32)
    central.writeUInt16LE(0, 34)
    central.writeUInt16LE(0, 36)
    central.writeUInt32LE(0, 38)
    central.writeUInt32LE(offset, 42)

    localParts.push(local, name, data)
    centralParts.push(central, name)
    offset += local.length + name.length + data.length
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(0, 4)
  eocd.writeUInt16LE(0, 6)
  eocd.writeUInt16LE(sorted.length, 8)
  eocd.writeUInt16LE(sorted.length, 10)
  eocd.writeUInt32LE(centralSize, 12)
  eocd.writeUInt32LE(offset, 16)
  eocd.writeUInt16LE(0, 20)

  return Buffer.concat([...localParts, ...centralParts, eocd])
}

export function computePack(id) {
  const cfg = PACKS[id]
  if (!cfg) throw new Error(`Unknown pack: ${id}`)
  const payloadAbs = path.join(root, ...cfg.payloadDir.split('/'))
  if (!existsSync(payloadAbs)) throw new Error(`Payload directory missing: ${cfg.payloadDir}`)

  const relFiles = walkFiles(payloadAbs)
  if (relFiles.length === 0) throw new Error(`Payload directory is empty: ${cfg.payloadDir}`)

  const entries = relFiles.map((rel) => ({
    path: rel,
    data: readFileSync(path.join(payloadAbs, ...rel.split('/'))),
  }))
  const archive = buildStoredZip(entries)
  const manifest = {
    schema: 'agenticincome.pack-manifest.v1',
    productId: id,
    name: cfg.name,
    version: cfg.version,
    license: cfg.license,
    upstream: cfg.upstream,
    payloadPatches: cfg.patches ?? [],
    archive: {
      name: cfg.archiveName,
      path: `${cfg.releaseDir}/${cfg.archiveName}`,
      bytes: archive.length,
      sha256: sha256(archive),
    },
    fileCount: entries.length,
    files: entries.map((entry) => ({
      path: entry.path,
      bytes: entry.data.length,
      sha256: sha256(entry.data),
    })),
    deterministic: 'Entries sorted by path, stored uncompressed, fixed 1980-01-01 DOS timestamp, no extra fields.',
    generatedBy: 'scripts/package-pack.mjs',
    verification: cfg.verification,
  }
  return { cfg, archive, manifest }
}

function serialize(manifest) {
  return `${JSON.stringify(manifest, null, 2)}\n`
}

export function verifyPack(id) {
  const failures = []
  const { cfg, archive, manifest } = computePack(id)
  const manifestAbs = path.join(root, ...cfg.manifestPath.split('/'))
  const archiveAbs = path.join(root, ...manifest.archive.path.split('/'))

  if (!existsSync(manifestAbs)) failures.push(`missing manifest: ${cfg.manifestPath}`)
  else {
    const expected = serialize(manifest)
    const actual = readFileSync(manifestAbs, 'utf8').replace(/\r\n/g, '\n')
    if (actual !== expected) failures.push(`manifest out of date: ${cfg.manifestPath} (re-run node scripts/package-pack.mjs ${id})`)
  }
  if (!existsSync(archiveAbs)) failures.push(`missing archive: ${manifest.archive.path}`)
  else {
    const actualArchive = readFileSync(archiveAbs)
    if (sha256(actualArchive) !== manifest.archive.sha256) {
      failures.push(`archive sha256 mismatch: ${manifest.archive.path} (on disk ${sha256(actualArchive)}, expected ${manifest.archive.sha256})`)
    }
    if (!actualArchive.equals(archive)) {
      failures.push(`archive bytes differ from a deterministic rebuild: ${manifest.archive.path}`)
    }
  }
  return { id, cfg, manifest, failures }
}

function main(argv) {
  const check = argv.includes('--check')
  const ids = argv.filter((arg) => !arg.startsWith('--'))
  const targetIds = ids.length > 0 ? ids : Object.keys(PACKS)

  if (targetIds.some((id) => !PACKS[id])) {
    console.error(`Unknown pack id. Known: ${Object.keys(PACKS).join(', ')}`)
    process.exit(2)
  }

  if (check) {
    let failed = 0
    for (const id of targetIds) {
      const result = verifyPack(id)
      if (result.failures.length > 0) {
        failed += 1
        for (const failure of result.failures) console.error(`[FAIL] ${id}: ${failure}`)
      } else {
        console.log(`[OK] ${id} version ${result.cfg.version} ${result.manifest.archive.name} entries=${result.manifest.fileCount} sha256=${result.manifest.archive.sha256}`)
      }
    }
    process.exit(failed > 0 ? 1 : 0)
  }

  for (const id of targetIds) {
    const { cfg, archive, manifest } = computePack(id)
    const releaseAbs = path.join(root, ...cfg.releaseDir.split('/'))
    const manifestAbs = path.join(root, ...cfg.manifestPath.split('/'))
    mkdirSync(releaseAbs, { recursive: true })
    const archiveAbs = path.join(root, ...manifest.archive.path.split('/'))
    writeFileSync(archiveAbs, archive)
    writeFileSync(manifestAbs, serialize(manifest), 'utf8')
    console.log(`built ${id} version ${cfg.version}: ${manifest.archive.path} (${archive.length} bytes, ${manifest.fileCount} files, sha256=${manifest.archive.sha256})`)
    console.log(`wrote ${cfg.manifestPath}`)
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2))
}
