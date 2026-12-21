// The paid Blueprint files are delivered privately (Polar file downloads).
// This repository keeps only recorded hashes/counts and short leading previews.
// These tests hold that boundary: no payload in the tree, every public surface
// agrees on the recorded metadata, previews stay partial, and no committed
// file is byte-identical to a paid file.

import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = (rel) => readFileSync(path.join(root, rel), 'utf8')

const PAYLOAD_PATHS = [
  'products/blueprint/00-README.md',
  'products/blueprint/operating-desk-architecture.md',
  'products/blueprint/coding-tool-comparison-matrix.md',
  'products/blueprint/recurring-payer-catalog.csv',
  'products/blueprint/offer-and-waitlist-ladder.md',
  'products/blueprint/polar-fulfillment-checklist.md',
  'products/blueprint/MANIFEST.json',
]
const PINNED_PAID_FILES = {
  "products/blueprint/00-README.md": {
    "sha256": "85c3ab866585653e92a4788cdefddf8cb95ed37802d53e6cbc4b114da9bd9a09",
    "bytes": 9168,
    "lines": 107
  },
  "products/blueprint/operating-desk-architecture.md": {
    "sha256": "466c38e95d78eb1d203fdd577067a85c7a9360f52ef0ee312c5cb1492f50bd98",
    "bytes": 12385,
    "lines": 179
  },
  "products/blueprint/coding-tool-comparison-matrix.md": {
    "sha256": "cb77a1c22adbd5b4ed30e6661bc8dfff5646da5af0a0e469ec9a0c7115f4e9b0",
    "bytes": 12989,
    "lines": 149
  },
  "products/blueprint/recurring-payer-catalog.csv": {
    "sha256": "777e62c4f9f0e63c9cf02a2737ac9169fbf3f579adaa7c3807e15015cbd78c3d",
    "bytes": 4126,
    "lines": 13
  },
  "products/blueprint/offer-and-waitlist-ladder.md": {
    "sha256": "d0d6b65a8922d247c1895302de8284682651170df184cccf42c51a5ba27322ef",
    "bytes": 11900,
    "lines": 166
  },
  "products/blueprint/polar-fulfillment-checklist.md": {
    "sha256": "875acc49dc9fa04dbcd0935bd7ce7215dae5cb96722171ec8b137c28577ad833",
    "bytes": 16951,
    "lines": 218
  },
  "products/blueprint/MANIFEST.json": {
    "sha256": "763e7bf1f5feede0f1ff77ab459bd7988e247581f84fbefb1ce4272b5fdbd508",
    "bytes": 3277,
    "lines": 71
  }
}
const HASHES_PATH = 'products/blueprint/paid-hashes.json'
const LEAK_SCAN_SKIP_DIRS = new Set(['node_modules', '.git', '.next'])
const LEAK_SCAN_MAX_BYTES = 1024 * 1024

function loadPackManifests(src = read('lib/pack-manifests.ts')) {
  const marker = 'export const PACK_MANIFESTS: Record<string, PackManifest> = '
  const start = src.indexOf(marker)
  assert.ok(start >= 0, 'PACK_MANIFESTS declaration not found in lib/pack-manifests.ts')
  const jsonStart = start + marker.length
  const jsonEnd = src.indexOf('\n\nexport function getPackManifest', jsonStart)
  assert.ok(jsonEnd > jsonStart, 'getPackManifest footer not found in lib/pack-manifests.ts')
  return JSON.parse(src.slice(jsonStart, jsonEnd))
}

function splitLines(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop()
  return lines
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

function previewPathFor(diskPath) {
  if (diskPath.endsWith('recurring-payer-catalog.csv')) {
    return 'products/blueprint/previews/recurring-payer-catalog.sample.csv'
  }
  return `products/blueprint/previews/${path.basename(diskPath)}.preview`
}

// Returns repo-relative paths of committed-tree files whose SHA-256 equals a paid file hash.
// A returning paid file may have CRLF endings or a changed trailing newline, so
// hash the raw bytes plus line-ending and trailing-newline variants.
function digestVariants(bytes) {
  const text = bytes.toString('utf8').replace(/\r\n/g, '\n')
  const trimmed = text.replace(/\s+$/, '')
  return [bytes, text, trimmed, `${trimmed}\n`].map((v) => createHash('sha256').update(v).digest('hex'))
}

function findPaidHashLeaks(scanRoot, paidHashes) {
  const paid = new Set(paidHashes)
  const leaks = []
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!LEAK_SCAN_SKIP_DIRS.has(entry.name)) walk(path.join(dir, entry.name))
        continue
      }
      if (!entry.isFile()) continue
      const abs = path.join(dir, entry.name)
      const bytes = readFileSync(abs)
      if (bytes.length >= LEAK_SCAN_MAX_BYTES) continue
      if (digestVariants(bytes).some((digest) => paid.has(digest))) leaks.push(path.relative(scanRoot, abs))
    }
  }
  walk(scanRoot)
  return leaks
}

function withTempCopy(prefix, fn) {
  const tempBase = path.resolve(os.tmpdir())
  const temp = mkdtempSync(path.join(tempBase, prefix))
  assert.equal(path.dirname(temp), tempBase)
  try {
    for (const rel of ['products', 'public/downloads', 'scripts/build-pack-manifests.mjs', 'lib']) {
      cpSync(path.join(root, rel), path.join(temp, rel), { recursive: true })
    }
    return fn(temp)
  } finally {
    assert.equal(path.dirname(path.resolve(temp)), tempBase)
    rmSync(temp, { recursive: true, force: true })
  }
}

const runGenerator = (cwd) => spawnSync(process.execPath, ['scripts/build-pack-manifests.mjs'], { cwd, encoding: 'utf8' })

test('(a) none of the seven paid Blueprint payload files exist in the public tree', () => {
  for (const rel of PAYLOAD_PATHS) {
    assert.equal(existsSync(path.join(root, rel)), false, `paid payload file must not be committed: ${rel}`)
  }
  // The older public kits stay; verify-public-surface.mjs reads service-kit.md.
  for (const rel of ['products/blueprint/service-kit.md', 'products/blueprint/product-kit.md', 'products/blueprint/system-kit.md']) {
    assert.ok(existsSync(path.join(root, rel)), `public kit must remain: ${rel}`)
  }
})

test('(b) catalog.json, lib/pack-manifests.ts and paid-hashes.json agree on names, bytes and counts', () => {
  const catalog = JSON.parse(read('products/catalog.json'))
  const blueprint = catalog.products.find((p) => p.id === 'blueprint')
  assert.ok(blueprint, 'blueprint entry missing from products/catalog.json')
  assert.equal(blueprint.delivery.type, 'polar-file-download')
  assert.equal(blueprint.delivery.manifest, HASHES_PATH)
  assert.deepEqual(blueprint.delivery.files, PAYLOAD_PATHS, 'catalog delivery.files lists the 7 delivered files in install order')

  const hashes = JSON.parse(read(HASHES_PATH))
  assert.equal(hashes.schema_version, 1)
  assert.deepEqual(hashes.files.map((f) => f.path), PAYLOAD_PATHS, 'paid-hashes.json records exactly the delivered files')
  for (const record of hashes.files) {
    assert.deepEqual(Object.keys(record).sort(), ['bytes', 'lines', 'path', 'sha256'], `${record.path} record holds metadata only`)
    assert.ok(Number.isSafeInteger(record.bytes) && record.bytes >= 1000, `${record.path} bytes must be substantive`)
    assert.ok(Number.isSafeInteger(record.lines) && record.lines > 1, `${record.path} lines must be positive`)
    assert.match(record.sha256, /^[0-9a-f]{64}$/, `${record.path} sha256 must be lowercase hex`)
  }

  const manifest = loadPackManifests().blueprint
  assert.equal(manifest.previewMode, 'deliverable-files')
  assert.deepEqual(manifest.files.map((f) => f.diskPath), PAYLOAD_PATHS)
  const byPath = new Map(hashes.files.map((f) => [f.path, f]))
  let total = 0
  for (const file of manifest.files) {
    const record = byPath.get(file.diskPath)
    assert.equal(file.path, file.diskPath)
    assert.equal(file.bytes, record.bytes, `${file.diskPath} bytes disagree with paid-hashes.json`)
    assert.equal(file.totalLines, record.lines, `${file.diskPath} lines disagree with paid-hashes.json`)
    assert.equal(file.sizeLabel, formatSize(record.bytes))
    assert.equal(file.previewPath, previewPathFor(file.diskPath))
    assert.deepEqual(file.excerpt, splitLines(read(file.previewPath)), `${file.diskPath} excerpt must be the committed preview`)
    total += record.bytes
  }
  assert.equal(manifest.totalFilesLabel, `${PAYLOAD_PATHS.length} delivered files`)
  assert.equal(manifest.totalSizeLabel, formatSize(total))

  // lib/offers.ts lists the same files by name, in order.
  const offers = read('lib/offers.ts')
  const slugIdx = offers.indexOf("slug: 'blueprint'")
  assert.ok(slugIdx >= 0)
  const nextSlug = offers.indexOf("slug: '", slugIdx + 1)
  const block = nextSlug > slugIdx ? offers.slice(slugIdx, nextSlug) : offers.slice(slugIdx)
  const deliverables = [...block.match(/deliverables:\s*\[([\s\S]*?)\]/)[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1])
  assert.deepEqual(deliverables.map((d) => d.split(':')[0].trim()), PAYLOAD_PATHS.map((p) => path.basename(p)))
})

test('(c) each preview is a short leading sample under 40% of the recorded source lines and bytes', () => {
  const hashes = JSON.parse(read(HASHES_PATH))
  for (const record of hashes.files) {
    const rel = previewPathFor(record.path)
    assert.ok(existsSync(path.join(root, rel)), `missing preview: ${rel}`)
    const raw = readFileSync(path.join(root, rel))
    const lines = splitLines(raw.toString('utf8'))
    assert.ok(lines.length >= 1 && lines.join('').trim().length > 0, `${rel} must not be empty`)
    assert.ok(lines.length <= 20, `${rel} must be at most 20 lines`)
    assert.ok(lines.length < record.lines * 0.4, `${rel} has ${lines.length} lines, not under 40% of ${record.lines}`)
    assert.ok(raw.length < record.bytes * 0.4, `${rel} has ${raw.length} bytes, not under 40% of ${record.bytes}`)
    if (record.path.endsWith('.csv')) assert.equal(lines.length, 3, 'CSV sample is header plus exactly 2 records')
  }
})

test('(d) leak guard: no file in the tree hashes to a paid Blueprint file', () => {
  const hashes = JSON.parse(read(HASHES_PATH)).files.map((f) => f.sha256)
  assert.deepEqual(findPaidHashLeaks(root, hashes), [], 'paid file content found in the public tree')
})

test('(d) leak guard detects a byte-identical copy anywhere in a synthetic tree', () => {
  const temp = mkdtempSync(path.join(path.resolve(os.tmpdir()), 'blueprint-leak-guard-'))
  try {
    const secret = Buffer.from('synthetic paid payload\n'.repeat(80))
    const digest = createHash('sha256').update(secret).digest('hex')
    writeFileSync(path.join(temp, 'harmless.md'), 'public\n')
    assert.deepEqual(findPaidHashLeaks(temp, [digest]), [])
    mkdirSync(path.join(temp, 'node_modules', 'pkg'), { recursive: true })
    writeFileSync(path.join(temp, 'node_modules', 'pkg', 'skipped.bin'), secret)
    assert.deepEqual(findPaidHashLeaks(temp, [digest]), [], 'node_modules is skipped')
    mkdirSync(path.join(temp, 'deep', 'nested'), { recursive: true })
    writeFileSync(path.join(temp, 'deep', 'nested', 'renamed.txt'), secret)
    assert.deepEqual(findPaidHashLeaks(temp, [digest]), [path.join('deep', 'nested', 'renamed.txt')])
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
})

test('blueprint money-gate invariants and public copy hold without the payload', () => {
  const catalog = JSON.parse(read('products/catalog.json'))
  const blueprint = catalog.products.find((p) => p.id === 'blueprint')
  assert.equal(blueprint.price_cents, 6700)
  assert.equal(blueprint.interval, null)
  assert.match(blueprint.license, /Not for resale or redistribution/)
  for (const gatedId of ['agent-team-pro', 'private-intel', 'claims-guard-pack', 'abos-pack-bundle', 'vibe-os-pack']) {
    const gated = catalog.products.find((p) => p.id === gatedId)
    assert.ok(gated, `missing catalog product ${gatedId}`)
    assert.equal(gated.status.trim().toLowerCase().startsWith('for sale'), false, `gated product ${gatedId} must remain closed`)
  }
  const banned = [
    /\b5[-–]20[x×]\b/i,
    /\b(10x|100x)\b/i,
    /\bFortune\s*500\b/i,
    /\b(guaranteed income|guaranteed revenue|effortless passive|autopilot income|get rich)\b/i,
  ]
  const repoUrl = 'github.com/frankxai/agenticincome'
  const hasBannedRepoUrl = (text) =>
    text.toLowerCase().split(repoUrl).slice(1).some((rest) => !rest.startsWith('-skills') && !/^\w/.test(rest))
  const previews = JSON.parse(read(HASHES_PATH)).files.map((f) => previewPathFor(f.path))
  for (const rel of ['lib/offers.ts', ...previews]) {
    const content = read(rel)
    for (const re of banned) assert.doesNotMatch(content, re, `${rel} triggered banned claim check ${re}`)
    assert.equal(hasBannedRepoUrl(content), false, `${rel} links the public repo as a delivery source`)
  }
  for (const re of banned) assert.doesNotMatch(JSON.stringify(blueprint), re)
})

test('(e) generator has zero drift and private previews over the limits are refused without replacing safe output', () => {
  withTempCopy('blueprint-private-limits-', (temp) => {
    const output = path.join(temp, 'lib/pack-manifests.ts')
    const original = readFileSync(output, 'utf8')
    const first = runGenerator(temp)
    assert.equal(first.status, 0, first.stderr)
    assert.equal(readFileSync(output, 'utf8'), original, 'generator must have zero drift')

    const hashesAbs = path.join(temp, HASHES_PATH)
    const hashesRaw = readFileSync(hashesAbs, 'utf8')
    const doc = 'products/blueprint/previews/operating-desk-architecture.md.preview'
    const csv = 'products/blueprint/previews/recurring-payer-catalog.sample.csv'
    const rejected = (rel, text, reason) => {
      const abs = path.join(temp, rel)
      const before = readFileSync(abs, 'utf8')
      writeFileSync(abs, text)
      const result = runGenerator(temp)
      assert.notEqual(result.status, 0, String(reason))
      assert.match(result.stderr, reason)
      assert.equal(readFileSync(output, 'utf8'), original, 'failed generation retains the last safe manifest')
      writeFileSync(abs, before)
    }
    const synthetic = (n, width = 8) => Array.from({ length: n }, (_, i) => `line ${String(i).padStart(width, '0')}`).join('\n') + '\n'

    rejected(doc, '', /Private deliverable preview is empty/)
    rejected(doc, synthetic(21), /exceeds 20 lines/)
    const setRecord = (diskPath, patch) => {
      const parsed = JSON.parse(hashesRaw)
      Object.assign(parsed.files.find((f) => f.path === diskPath), patch)
      return JSON.stringify(parsed, null, 2)
    }
    rejected(HASHES_PATH, setRecord('products/blueprint/operating-desk-architecture.md', { lines: 40 }), /exceeds 40% of the source lines/)
    rejected(HASHES_PATH, setRecord('products/blueprint/operating-desk-architecture.md', { bytes: 2000 }), /exceeds 40% of the source bytes/)
    rejected(HASHES_PATH, setRecord('products/blueprint/operating-desk-architecture.md', { sha256: 'not-a-hash' }), /invalid sha256/)
    rejected(HASHES_PATH, setRecord('products/blueprint/operating-desk-architecture.md', { path: 'products/blueprint/other.md' }), /Missing paid-hashes.json record/)
    const dropped = JSON.parse(hashesRaw)
    dropped.files.pop()
    rejected(HASHES_PATH, JSON.stringify(dropped), /must record exactly the files/)
    const lines = splitLines(readFileSync(path.join(temp, csv), 'utf8'))
    rejected(csv, lines.slice(0, 2).join('\n') + '\n', /header and exactly 2 records/)
    rejected(csv, [...lines, lines[2]].join('\n') + '\n', /header and exactly 2 records/)
  })
})

test('(e) generic protected reads default to protection and refuse complete, heavy or misleading samples', () => {
  withTempCopy('blueprint-protected-defaults-', (temp) => {
    const generator = path.join(temp, 'scripts/build-pack-manifests.mjs')
    const source = readFileSync(generator, 'utf8')
    const output = path.join(temp, 'lib/pack-manifests.ts')
    const safe = readFileSync(output, 'utf8')
    const marker = 'const blueprintFiles ='
    assert.equal(source.split(marker).length, 2)
    // Inject a call to the generic reader against synthetic fixtures in the temp dir.
    const call = (line) => {
      writeFileSync(generator, source.replace(marker, `${line}\n${marker}`))
      return spawnSync(process.execPath, ['scripts/build-pack-manifests.mjs'], { cwd: temp, encoding: 'utf8' })
    }
    const expectRefusal = (line, reason) => {
      const result = call(line)
      assert.notEqual(result.status, 0, String(reason))
      assert.match(result.stderr, reason)
      assert.equal(readFileSync(output, 'utf8'), safe, 'failed generation retains the last safe manifest')
    }
    const fixture = (rel, text) => writeFileSync(path.join(temp, rel), text)
    const longDoc = Array.from({ length: 60 }, (_, i) => `Synthetic paid detail ${i}`).join('\n') + '\n'
    const docLines = splitLines(longDoc)

    fixture('products/blueprint/short.md', '# Synthetic paid payload\nFull private content\n')
    expectRefusal("readDiskItem('products/blueprint/short.md', {})", /Protected deliverable needs an explicit partial sample/)
    fixture('products/blueprint/padded.md', '# Synthetic\nPrivate\n' + '\n'.repeat(30))
    expectRefusal("readDiskItem('products/blueprint/padded.md', {})", /Protected deliverable needs an explicit partial sample/)
    fixture('products/blueprint/near.md', Array.from({ length: 23 }, (_, i) => `Paid detail ${i}`).join('\n'))
    expectRefusal("readDiskItem('products/blueprint/near.md', {})", /Protected preview exceeds half the source lines/)
    fixture('products/blueprint/heavy.md', ['界'.repeat(3000), ...Array.from({ length: 70 }, (_, i) => `x${i}`)].join('\n'))
    expectRefusal("readDiskItem('products/blueprint/heavy.md', {})", /Protected preview exceeds half the source bytes/)

    fixture('products/blueprint/long.md', longDoc)
    fixture('products/blueprint/previews/full.sample.md', longDoc)
    expectRefusal("readDiskItem('products/blueprint/long.md', { previewPath: 'products/blueprint/previews/full.sample.md' })", /Public sample must be shorter than protected deliverable/)
    fixture('products/blueprint/previews/reordered.sample.md', [docLines[0], docLines[2], docLines[1]].join('\n'))
    expectRefusal("readDiskItem('products/blueprint/long.md', { previewPath: 'products/blueprint/previews/reordered.sample.md' })", /Protected preview must be a leading source sample/)

    const csvRows = ['a,b,c', ...Array.from({ length: 12 }, (_, i) => `r${i},${i},x`)]
    fixture('products/blueprint/synthetic.csv', csvRows.join('\n') + '\n')
    for (const bad of [csvRows.slice(1, 3), [csvRows[0], csvRows[2], csvRows[1]], csvRows.slice(0, 4), ['', ...csvRows.slice(1, 3)]]) {
      fixture('products/blueprint/previews/synthetic.sample.csv', bad.join('\n'))
      expectRefusal("readDiskItem('products/blueprint/synthetic.csv', { kind: 'csv', previewPath: 'products/blueprint/previews/synthetic.sample.csv', previewRecords: 2 })", /Protected CSV preview must contain its header and exactly 2 leading records/)
    }

    fixture('products/blueprint/previews/genuine.sample.md', docLines.slice(0, 3).join('\n'))
    const genuine = call("readDiskItem('products/blueprint/long.md', { previewPath: 'products/blueprint/previews/genuine.sample.md' })")
    assert.equal(genuine.status, 0, genuine.stderr)
    const publicRead = call("readDiskItem('products/blueprint/short.md', { protectedDeliverable: false })")
    assert.equal(publicRead.status, 0, publicRead.stderr)
    assert.equal(readFileSync(output, 'utf8'), safe, 'injected reads are not added to the manifest')
  })
})

test('(f) recorded digest, byte count and line count match the pinned list, so the hash file cannot widen a preview', () => {
  const recorded = Object.fromEntries(
    JSON.parse(read(HASHES_PATH)).files.map((f) => [f.path, { sha256: f.sha256, bytes: f.bytes, lines: f.lines }]),
  )
  assert.deepEqual(recorded, PINNED_PAID_FILES)
})

test('(g) the leak walker catches a paid file that returns with CRLF endings and no final newline', () => {
  const original = 'line one\nline two\nline three\n'
  const paidDigest = createHash('sha256').update(original).digest('hex')
  const dir = mkdtempSync(path.join(os.tmpdir(), 'bp-leak-'))
  try {
    writeFileSync(path.join(dir, 'returned.md'), 'line one\r\nline two\r\nline three')
    writeFileSync(path.join(dir, 'harmless.md'), 'unrelated text')
    assert.deepEqual(findPaidHashLeaks(dir, [paidDigest]), ['returned.md'])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
