import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const checker = fileURLToPath(new URL('../scripts/check-internal-links.mjs', import.meta.url))

function check(t, files) {
  const root = mkdtempSync(path.join(os.tmpdir(), 'income-links-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(path.join(root, 'app'))
  for (const [name, content] of Object.entries(files)) {
    const target = path.join(root, name)
    mkdirSync(path.dirname(target), { recursive: true })
    writeFileSync(target, content)
  }
  return spawnSync(process.execPath, [checker], { cwd: root, encoding: 'utf8' })
}

test('rejects missing routes in shared components, including nested MDX', (t) => {
  const result = check(t, {
    'app/page.tsx': '<a href="/">Home</a>',
    'components/Nav.tsx': '<a href="/missing-nav">Missing</a>',
    'components/help/Guide.mdx': '<a href="/missing-guide">Guide</a>',
  })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /components\/Nav\.tsx → unknown internal: \/missing-nav/)
  assert.match(result.stderr, /components\/help\/Guide\.mdx → unknown internal: \/missing-guide/)
})

test('rejects missing downloads and schemas instead of allowing entire directories', (t) => {
  const result = check(t, {
    'app/page.tsx': '<a href="/downloads/missing.md">Download</a><a href="/schemas/missing.json">Schema</a>',
  })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /unknown internal: \/downloads\/missing.md/)
  assert.match(result.stderr, /unknown internal: \/schemas\/missing.json/)
})

test('accepts existing public files with query strings and fragments', (t) => {
  const result = check(t, {
    'app/page.tsx': '<a href="/downloads/guide.md?source=home#intro">Guide</a><a href="/schemas/brief.json">Schema</a><a href="/icon.svg">Icon</a>',
    'public/downloads/guide.md': '# Guide',
    'public/schemas/brief.json': '{}',
    'public/icon.svg': '<svg/>',
  })
  assert.equal(result.status, 0, result.stderr)
})

test('does not mistake public directories for downloadable files', (t) => {
  const result = check(t, {
    'app/page.tsx': '<a href="/downloads/folder">Download</a>',
    'public/downloads/folder/readme.md': '# Guide',
  })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /unknown internal: \/downloads\/folder/)
})

test('checks static href attributes with whitespace around the equals sign', (t) => {
  const result = check(t, {
    'app/page.tsx': '<a href = "/missing">Missing</a>',
  })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /unknown internal: \/missing/)
})

test('accepts real pages and non-local links when components is absent', (t) => {
  const result = check(t, {
    'app/page.tsx': '<a href="/guide?view=full#intro">Guide</a><a href="https://example.com">External</a><a href="//example.com/guide">Protocol-relative</a><a href="mailto:hello@example.com">Email</a><a href="#intro">Jump</a>',
    'app/guide/page.mdx': '# Guide',
  })
  assert.equal(result.status, 0, result.stderr)
})
