import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { PACKS, walkFiles } from '../scripts/package-pack.mjs'

const root = process.cwd()
const read = (rel) => readFileSync(path.join(root, rel))
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')
const PYTHON = process.platform === 'win32' ? 'python' : 'python3'
const CATALOG = JSON.parse(read('products/catalog.json').toString('utf8'))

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

for (const [id, cfg] of Object.entries(PACKS)) {
  test(`${id}: archive, manifest, payload, and catalog entry agree while checkout stays gated`, () => {
    const manifest = JSON.parse(read(cfg.manifestPath).toString('utf8'))
    assert.equal(manifest.schema, 'agenticincome.pack-manifest.v1')
    assert.equal(manifest.productId, id)
    assert.equal(manifest.version, cfg.version)
    assert.equal(manifest.license, cfg.license)
    assert.equal(manifest.upstream.repo, cfg.upstream.repo)
    assert.equal(manifest.upstream.path, cfg.upstream.path)
    assert.match(manifest.upstream.commit, /^[0-9a-f]{40}$/)
    assert.equal(manifest.archive.name, cfg.archiveName)
    assert.equal(manifest.payloadPatches.length, cfg.patches.length, `${id}: patch documentation drift`)

    assert.ok(existsSync(path.join(root, manifest.archive.path)), `missing archive ${manifest.archive.path}`)
    const archive = read(manifest.archive.path)
    assert.equal(manifest.archive.bytes, archive.length)
    assert.equal(manifest.archive.sha256, sha256(archive))
    assert.equal(manifest.fileCount, manifest.files.length)

    const names = listZipEntries(archive)
    assert.equal(names.length, manifest.files.length)
    assert.deepEqual([...names].sort(), manifest.files.map((file) => file.path).sort())
    const payloadFiles = walkFiles(path.join(root, cfg.payloadDir))
    assert.deepEqual([...payloadFiles].sort(), manifest.files.map((file) => file.path).sort(), 'every payload file must be listed')

    for (const file of manifest.files) {
      const payload = read(path.join(cfg.payloadDir, file.path))
      assert.equal(file.bytes, payload.length, `${file.path}: byte count mismatch`)
      assert.equal(file.sha256, sha256(payload), `${file.path}: SHA-256 mismatch`)
    }

    const entry = CATALOG.products.find((product) => product.id === id)
    assert.ok(entry, `${id} missing from products/catalog.json`)
    assert.deepEqual(entry.delivery.files, [manifest.archive.path])
    assert.equal(entry.delivery.path, `/delivery/${id}`)
    assert.equal(entry.status.toLowerCase().startsWith('for sale'), false, `${id} must remain gated until Polar upload`)
    assert.ok(entry.status.startsWith('packaged'), `unexpected catalog status: ${entry.status}`)

    execFileSync(process.execPath, ['scripts/package-pack.mjs', '--check', id], { cwd: root, stdio: 'pipe' })
  })
}

test('packaged catalog prices stay one-time and Vibe OS is described with its real license', () => {
  const prices = { 'claims-guard-pack': 3900, 'vibe-os-pack': 2400, 'abos-pack-bundle': 9900 }
  for (const [id, cents] of Object.entries(prices)) {
    const entry = CATALOG.products.find((product) => product.id === id)
    assert.equal(entry.price_cents, cents, `${id} price changed`)
    assert.equal(entry.interval, null, `${id} should be one-time`)
  }

  const vibe = CATALOG.products.find((product) => product.id === 'vibe-os-pack')
  assert.match(vibe.license, /FSL-1\.1-ALv2/)
  assert.equal(/\bMIT\b/.test(`${vibe.license} ${vibe.description}`), false, 'vibe-os-pack must not be described as MIT')

  const offers = read('lib/offers.ts').toString('utf8')
  const start = offers.indexOf("slug: 'vibe-os-pack'")
  const end = offers.indexOf("slug: 'claims-guard-pack'")
  assert.ok(start >= 0 && end > start, 'vibe-os-pack offer block not found')
  const vibeOffer = offers.slice(start, end)
  assert.match(vibeOffer, /FSL-1\.1-ALv2/, 'vibe offer copy must state the real license')
  assert.equal(/\bMIT\b/.test(vibeOffer), false, 'vibe offer copy must not claim MIT')
  assert.equal(vibeOffer.includes('state_to_prompt.py'), false, 'vibe offer copy must not name a file absent from the archive')

  const vibeSpec = read('products/vibe-os-pack/PRODUCT.md').toString('utf8')
  assert.match(vibeSpec, /FSL-1\.1-ALv2/)
  assert.equal(vibeSpec.includes('Public MIT source'), false)
  assert.equal(vibeSpec.includes('state_to_prompt.py'), false)
  assert.equal(vibeSpec.includes('session-state-designer'), false)
})

test('claims-guard-pack payload passes its own suite and both fixtures', () => {
  const payload = 'products/claims-guard-pack/payload'
  const payloadTests = spawnSync(process.execPath, ['--test', '--test-force-exit', `${payload}/tests/claims-guard.test.mjs`], {
    cwd: root,
    encoding: 'utf8',
  })
  assert.equal(payloadTests.status, 0, payloadTests.stdout + payloadTests.stderr)

  const cli = `${payload}/scripts/claims-guard.mjs`
  const clean = spawnSync(process.execPath, [cli, `${payload}/fixtures/clean-launch-page.md`, '--strict'], { cwd: root, encoding: 'utf8' })
  assert.equal(clean.status, 0, clean.stdout + clean.stderr)
  assert.match(clean.stdout, /Composite verdict: PASS/)

  const failing = spawnSync(process.execPath, [cli, `${payload}/fixtures/failing-launch-page.md`, '--strict'], { cwd: root, encoding: 'utf8' })
  assert.equal(failing.status, 1, failing.stdout + failing.stderr)
  assert.match(failing.stdout, /Composite verdict: FAIL/)
})

test('abos-pack-bundle payload verifies its manifest and passes bundle and claims tests', () => {
  const payload = 'products/abos-pack-bundle/payload'
  const verify = spawnSync(process.execPath, [`${payload}/scripts/abos-check.mjs`, '--verify-manifest'], { cwd: root, encoding: 'utf8' })
  assert.equal(verify.status, 0, verify.stdout + verify.stderr)
  assert.match(verify.stdout, /PASS: 22\/22 pack files verified \(v0\.2\.0\)/)

  const bundleTests = spawnSync(process.execPath, ['--test', '--test-force-exit', `${payload}/tests/bundle.test.mjs`], {
    cwd: root,
    encoding: 'utf8',
  })
  assert.equal(bundleTests.status, 0, bundleTests.stdout + bundleTests.stderr)

  const claimsTests = spawnSync(
    process.execPath,
    ['--test', '--test-force-exit', `${payload}/claims-guard-pack/tests/claims-guard.test.mjs`],
    { cwd: root, encoding: 'utf8' },
  )
  assert.equal(claimsTests.status, 0, claimsTests.stdout + claimsTests.stderr)
})

test('vibe-os-pack payload parses, runs the prompt generator, and ships the FSL license files', () => {
  const payload = 'products/vibe-os-pack/payload'
  for (const name of ['LICENSE', 'LICENSING.md', 'NOTICE', 'PRODUCT.md', 'README.md', 'requirements.txt']) {
    assert.ok(existsSync(path.join(root, payload, name)), `${name} missing from the Vibe OS payload`)
  }
  assert.match(read(`${payload}/LICENSING.md`).toString('utf8'), /FSL-1\.1-ALv2/)

  const syntax = spawnSync(
    PYTHON,
    [
      '-B',
      '-c',
      "import ast,pathlib,sys\nfor p in pathlib.Path(sys.argv[1]).glob('*.py'):\n    ast.parse(p.read_text(encoding='utf-8'))\n",
      path.join(root, payload, 'tools'),
    ],
    { cwd: root, encoding: 'utf8' },
  )
  assert.equal(syntax.status, 0, syntax.stdout + syntax.stderr)

  const run = spawnSync(
    PYTHON,
    ['-B', path.join(root, payload, 'tools', 'vibe-prompt-generator.py'), '--state', 'deep_focus', '--json'],
    { cwd: root, encoding: 'utf8' },
  )
  assert.equal(run.status, 0, run.stderr)
  const prompt = JSON.parse(run.stdout)
  assert.equal(prompt.state, 'Deep Focus')
  assert.equal(prompt.bpm, 90)
  assert.equal(typeof prompt.music_prompt, 'string')
  assert.match(prompt.music_prompt, /90 BPM/)

  const keyCheck = [
    'import importlib.util, random, sys',
    'spec = importlib.util.spec_from_file_location("vibe_prompt_generator", sys.argv[1])',
    'mod = importlib.util.module_from_spec(spec)',
    'spec.loader.exec_module(mod)',
    'for seed in range(12):',
    '    random.seed(seed)',
    '    result = mod.generate_full_prompt(mod.VIBE_STATES["deep_focus"])',
    '    assert result["key"] in result["music_prompt"], (seed, result["key"], result["music_prompt"])',
  ].join('\n')
  const keyRun = spawnSync(PYTHON, ['-B', '-c', keyCheck, path.join(root, payload, 'tools', 'vibe-prompt-generator.py')], {
    cwd: root,
    encoding: 'utf8',
  })
  assert.equal(keyRun.status, 0, keyRun.stdout + keyRun.stderr)

  const customRun = spawnSync(
    PYTHON,
    ['-B', path.join(root, payload, 'tools', 'vibe-prompt-generator.py'), '--custom', '--bpm', '120', '--key', 'D Major', '--mood', 'triumphant', '--json'],
    { cwd: root, encoding: 'utf8' },
  )
  assert.equal(customRun.status, 0, customRun.stderr)
  const custom = JSON.parse(customRun.stdout)
  assert.equal(custom.bpm, 120)
  assert.equal(custom.key, 'D Major')
  assert.match(custom.music_prompt, /120 BPM/)
  assert.match(custom.music_prompt, /triumphant/)

  const mixerSource = read(`${payload}/tools/vibe-os-mixer.py`).toString('utf8')
  assert.equal(mixerSource.includes('music[:, 0]'), false, 'mixer must not flatten stereo music to the left channel')
  assert.match(mixerSource, /mix_audio\(music, freq_left, freq_right/)
  assert.match(mixerSource, /sample_width == 1/, 'mixer must decode 8-bit PCM explicitly')
  const freqSource = read(`${payload}/tools/frequency-generator-pro.py`).toString('utf8')
  assert.match(freqSource, /args\.harmonics\s*\n?\s*\)/, 'binaural generators must forward the selected harmonics profile')
  assert.equal(freqSource.includes('use_harmonics'), false, 'harmonics profile must not be reduced to a boolean')
  const solfeggioBranch = freqSource.slice(freqSource.indexOf('elif args.solfeggio:'), freqSource.indexOf('elif args.isochronic:'))
  assert.match(solfeggioBranch, /apply_noise_to_mono\(/, 'solfeggio mode must apply requested noise')
  const isochronicBranch = freqSource.slice(freqSource.indexOf('elif args.isochronic:'))
  assert.match(isochronicBranch, /apply_noise_to_mono\(/, 'isochronic mode must apply requested noise')
  const simpleFreqSource = read(`${payload}/tools/frequency-generator.py`).toString('utf8')
  assert.match(simpleFreqSource, /generate_solfeggio_sequence\(args\.duration, amplitude=args\.amplitude\)/)
  assert.match(simpleFreqSource, /generate_chakra_meditation\(args\.duration, args\.output, amplitude=args\.amplitude\)/)
  assert.match(mixerSource, /finally:/, 'mixer must clean up converted temporary WAV files')
})
