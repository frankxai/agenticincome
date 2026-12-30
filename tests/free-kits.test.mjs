import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { inflateRawSync } from 'node:zlib'
import { getOffer } from '../lib/offers.ts'
import { PACK_MANIFESTS } from '../lib/pack-manifests.ts'

const { kits } = JSON.parse(readFileSync('products/free-kits.json', 'utf8'))
const catalog = JSON.parse(readFileSync('products/catalog.json', 'utf8')).products

/** Reads name and content from each local file header. Enough for archives built by scripts/build-free-kits.mjs. */
function unzip(buffer) {
  const files = new Map()
  let at = 0
  while (buffer.readUInt32LE(at) === 0x04034b50) {
    const [method, size] = [buffer.readUInt16LE(at + 8), buffer.readUInt32LE(at + 18)]
    const [nameSize, extra] = [buffer.readUInt16LE(at + 26), buffer.readUInt16LE(at + 28)]
    const name = buffer.toString('utf8', at + 30, at + 30 + nameSize)
    const start = at + 30 + nameSize + extra
    const data = buffer.subarray(start, start + size)
    files.set(name, method === 8 ? inflateRawSync(data) : data)
    at = start + size
  }
  return files
}

for (const kit of kits) {
  test(`${kit.slug}: the download holds exactly the listed files`, () => {
    const bytes = readFileSync(`public${kit.download}`)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), kit.sha256)
    const files = unzip(bytes)
    assert.deepEqual([...files.keys()], kit.files.map((file) => `${kit.slug}/${file}`))
    for (const file of kit.files) assert.ok(files.get(`${kit.slug}/${file}`).equals(readFileSync(`products/${kit.slug}/kit/${file}`)), file)
    assert.ok(kit.files.includes('LICENSE') && kit.files.includes('START-HERE.md'))
  })

  test(`${kit.slug}: free in the catalog, on its page and in its listing`, () => {
    const offer = getOffer(kit.slug)
    assert.equal(catalog.find(({ id }) => id === kit.slug).price_cents, 0)
    assert.equal(offer.price, 'Free')
    assert.equal(offer.deliveryPath, kit.download)
    for (const { path } of PACK_MANIFESTS[kit.slug].files) assert.ok(kit.files.includes(path), `${path} is listed and not in the zip`)
    // Every file the offer names by path must be in the download.
    for (const [path] of JSON.stringify(offer.deliverables).matchAll(/[\w-]+(?:\/[\w-]+)*\.(?:md|mjs|py|yml)/g)) assert.ok(kit.files.includes(path), `${path} is promised and missing`)
    assert.doesNotMatch(readFileSync(`products/${kit.slug}/kit/START-HERE.md`, 'utf8') + JSON.stringify(offer), /\$\d+ (one-time|once)|polar/i)
  })
}

for (const [slug, guard] of [['claims-guard-pack', 'claims-guard-pack'], ['abos-pack-bundle', 'claims-guard-pack']]) {
  const folder = slug === guard ? `products/${slug}/kit` : `products/${slug}/kit/${guard}`

  test(`${slug}: a partner link does not count as its own disclosure`, async () => {
    const { auditCopy } = await import(`../${folder}/scripts/claims-guard.mjs`)
    const rules = (text) => auditCopy(text).gates.aiSlopAndTrust.findings.map(({ rule }) => rule)
    for (const link of ['https://example.com/?affiliate=123', '[Buy](https://example.com/?ref=affiliate)', 'https://commission.example/?via=1']) {
      assert.deepEqual(rules(`# Tool\n\nBuy it: ${link}`), ['undisclosed-affiliate'], link)
      assert.deepEqual(rules(`# Tool\n\nThis is an affiliate link.\n\nBuy it: ${link}`), [], link)
    }
  })

  test(`${slug}: a number needs a source the reader can find`, async () => {
    const { auditCopy } = await import(`../${folder}/scripts/claims-guard.mjs`)
    const uncited = (line) => auditCopy(`# Page\n\n${line}`).gates.citations.findings.length
    for (const line of ['Our study found a 40% increase in sales.', 'According to a recent study, 40% more sales.', '40% faster, according to our team.', 'Source: \n\n40% faster.']) assert.equal(uncited(line), 1, line)
    for (const line of ['40% faster ([report](https://example.com)).', '40% faster, according to Gartner.', '40% faster. Source: checkout logs, May.', 'We measured it in May 2026: 40% faster.', 'The 2025 Baymard survey shows a 40% increase.']) assert.equal(uncited(line), 0, line)
  })

  test(`${slug}: the GitHub check runs from where START-HERE puts it`, () => {
    const repo = mkdtempSync(join(tmpdir(), 'kit-repo-'))
    try {
      cpSync(folder, join(repo, guard), { recursive: true })
      for (const name of ['content', 'docs']) {
        mkdirSync(join(repo, name))
        writeFileSync(join(repo, name, 'page.md'), '# Notes\n\nRead the guide at https://example.com and start today.\n')
      }
      const [, command] = readFileSync(join(repo, guard, 'ci/claims-guard.yml'), 'utf8').match(/run: node (.+)/)
      const result = spawnSync('node', command.trim().split(' '), { cwd: repo, encoding: 'utf8' })
      assert.equal(result.status, 0, result.stdout + result.stderr)
      assert.match(readFileSync(`products/${slug}/kit/START-HERE.md`, 'utf8'), /`claims-guard-pack` folder at the top of your repository/)
    } finally {
      rmSync(repo, { recursive: true, force: true })
    }
  })
}

test('vibe-os-pack: the reported key is the key in the prompt', () => {
  const script = [
    'import importlib.util, random, sys',
    'spec = importlib.util.spec_from_file_location("g", sys.argv[1]); g = importlib.util.module_from_spec(spec); spec.loader.exec_module(g)',
    'for seed in range(40):',
    '    for state in g.VIBE_STATES.values():',
    '        random.seed(seed); out = g.generate_full_prompt(state, False)',
    '        assert out["key"] in out["music_prompt"].split(", "), (seed, out["key"], out["music_prompt"])',
  ].join('\n')
  const result = spawnSync('python3', ['-B', '-c', script, 'products/vibe-os-pack/kit/tools/vibe-prompt-generator.py'], { encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
})

test('abos-pack-bundle: the age limit for decisions is read', () => {
  const folder = mkdtempSync(join(tmpdir(), 'kit-decision-'))
  try {
    const file = join(folder, 'plan.md')
    writeFileSync(file, '# Plan\n\n**Date:** 2026-01-01\n\n## Decision\n\nA.\n\n## Why\n\nB.\n')
    const check = (...args) => spawnSync('node', ['products/abos-pack-bundle/kit/business-intelligence-pack/scripts/bi-vault.mjs', file, ...args], { encoding: 'utf8' })
    assert.match(check('--max-age-days', '1').stdout, /WARN/)
    assert.doesNotMatch(check('--max-age-days', '99999').stdout, /WARN/)
    assert.equal(check('--max-age-days').status, 2)
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
})

test('vibe-os-pack: custom prompts work and an unknown state is an error', () => {
  const run = (...args) => spawnSync('python3', ['-B', 'products/vibe-os-pack/kit/tools/vibe-prompt-generator.py', ...args], { encoding: 'utf8' })
  assert.equal(run('--custom', '--bpm', '120', '--key', 'D Major', '--mood', 'triumphant').stdout.trim(), 'triumphant, 120 BPM, D Major')
  assert.equal(JSON.parse(run('--custom', '--mood', 'calm', '--json').stdout).music_prompt, 'calm')
  assert.equal(run('--custom').status, 2)
  assert.equal(run('--state', 'nonsense', '--json').status, 2)
  assert.equal(JSON.parse(run('--state', 'deep_focus', '--json').stdout).state, 'Deep Focus')
})
