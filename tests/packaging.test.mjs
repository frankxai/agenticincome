import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { walkFiles } from '../scripts/package-pack.mjs'

const root = process.cwd()
const read = (rel) => readFileSync(path.join(root, rel))
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')

const ZIP_REL = 'products/claims-guard-pack/release/claims-guard-pack-v0.2.0.zip'
const PAYLOAD_DIR = 'products/claims-guard-pack/payload'
const MANIFEST = JSON.parse(read('products/claims-guard-pack/MANIFEST.json').toString('utf8'))
const CATALOG = JSON.parse(read('products/catalog.json').toString('utf8'))
const CLAIMS = CATALOG.products.find((product) => product.id === 'claims-guard-pack')

/** Read entry names from the zip central directory and confirm each local header agrees. */
function listZipEntries(buffer) {
  let eocd = -1
  for (let i = buffer.length - 22; i >= 0; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocd = i
      break
    }
  }
  assert.ok(eocd >= 0, 'zip end-of-central-directory record missing')
  const total = buffer.readUInt16LE(eocd + 10)
  let offset = buffer.readUInt32LE(eocd + 16)
  const names = []
  for (let i = 0; i < total; i++) {
    assert.equal(buffer.readUInt32LE(offset), 0x02014b50, 'central directory signature mismatch')
    const nameLength = buffer.readUInt16LE(offset + 28)
    const extraLength = buffer.readUInt16LE(offset + 30)
    const commentLength = buffer.readUInt16LE(offset + 32)
    const localOffset = buffer.readUInt32LE(offset + 42)
    const name = buffer.subarray(offset + 46, offset + 46 + nameLength).toString('utf8')
    assert.equal(buffer.readUInt32LE(localOffset), 0x04034b50, `local header signature mismatch for ${name}`)
    names.push(name)
    offset += 46 + nameLength + extraLength + commentLength
  }
  return names
}

test('payload traversal handles directories nested more than one level deep', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'package-pack-walk-'))
  try {
    mkdirSync(path.join(dir, 'docs', 'examples'), { recursive: true })
    writeFileSync(path.join(dir, 'docs', 'examples', 'sample.md'), '# Sample\n', 'utf8')
    writeFileSync(path.join(dir, 'ROOT.md'), '# Root\n', 'utf8')
    assert.deepEqual(walkFiles(dir), ['ROOT.md', 'docs/examples/sample.md'])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('claims-guard-pack is packaged v0.2.0 with a deterministic zip and SHA-256 manifest', () => {
  assert.ok(existsSync(path.join(root, ZIP_REL)), `missing archive ${ZIP_REL}`)
  const archive = read(ZIP_REL)

  assert.equal(MANIFEST.schema, 'agenticincome.pack-manifest.v1')
  assert.equal(MANIFEST.productId, 'claims-guard-pack')
  assert.equal(MANIFEST.version, '0.2.0')
  assert.equal(MANIFEST.license, 'MIT')
  assert.equal(MANIFEST.upstream.repo, 'https://github.com/frankxai/agentic-business-os')
  assert.equal(MANIFEST.upstream.path, 'packs/claims-guard-pack')
  assert.match(MANIFEST.upstream.commit, /^[0-9a-f]{40}$/)
  assert.equal(MANIFEST.archive.path, ZIP_REL)
  assert.equal(MANIFEST.archive.name, 'claims-guard-pack-v0.2.0.zip')
  assert.equal(MANIFEST.archive.bytes, archive.length)
  assert.equal(MANIFEST.archive.sha256, sha256(archive))
  assert.equal(MANIFEST.payloadPatches.length, 2, 'payload patches must be recorded in the manifest')
  assert.match(MANIFEST.payloadPatches.join(' '), /affiliate/i)
  assert.match(MANIFEST.payloadPatches.join(' '), /no_supported_files/)

  const names = listZipEntries(archive)
  assert.equal(names.length, 8)
  assert.equal(MANIFEST.fileCount, 8)
  assert.deepEqual([...names].sort(), MANIFEST.files.map((file) => file.path).sort())

  for (const file of MANIFEST.files) {
    const payload = read(path.join(PAYLOAD_DIR, file.path))
    assert.equal(file.bytes, payload.length, `${file.path}: byte count mismatch`)
    assert.equal(file.sha256, sha256(payload), `${file.path}: SHA-256 mismatch`)
  }

  execFileSync(process.execPath, ['scripts/package-pack.mjs', '--check'], { cwd: root, stdio: 'pipe' })
})

test('claims-guard-pack catalog entry is catalog-ready and stays gated until Polar upload', () => {
  assert.ok(CLAIMS, 'claims-guard-pack missing from products/catalog.json')
  assert.equal(CLAIMS.price_cents, 3900)
  assert.equal(CLAIMS.interval, null)
  assert.deepEqual(CLAIMS.delivery.files, [ZIP_REL])
  assert.equal(CLAIMS.delivery.path, '/delivery/claims-guard-pack')
  assert.equal(
    CLAIMS.status.toLowerCase().startsWith('for sale'),
    false,
    'claims-guard-pack must remain gated until the Polar product and file upload exist',
  )
  assert.ok(CLAIMS.status.startsWith('packaged v0.2.0'), `unexpected catalog status: ${CLAIMS.status}`)
})

test('packaged claims-guard payload runs its own tests and both fixtures', () => {
  const payloadTests = spawnSync(
    process.execPath,
    ['--test', '--test-force-exit', `${PAYLOAD_DIR}/tests/claims-guard.test.mjs`],
    { cwd: root, encoding: 'utf8' },
  )
  assert.equal(payloadTests.status, 0, payloadTests.stdout + payloadTests.stderr)

  const cli = `${PAYLOAD_DIR}/scripts/claims-guard.mjs`
  const clean = spawnSync(process.execPath, [cli, `${PAYLOAD_DIR}/fixtures/clean-launch-page.md`, '--strict'], {
    cwd: root,
    encoding: 'utf8',
  })
  assert.equal(clean.status, 0, clean.stdout + clean.stderr)
  assert.match(clean.stdout, /Composite verdict: PASS/)

  const failing = spawnSync(process.execPath, [cli, `${PAYLOAD_DIR}/fixtures/failing-launch-page.md`, '--strict'], {
    cwd: root,
    encoding: 'utf8',
  })
  assert.equal(failing.status, 1, failing.stdout + failing.stderr)
  assert.match(failing.stdout, /Composite verdict: FAIL/)
})
