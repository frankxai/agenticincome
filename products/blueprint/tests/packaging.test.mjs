import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { analyzeCatalog } from '../scripts/catalog-check.mjs'
import { auditFiles, auditText } from '../scripts/claims-audit.mjs'
import { verifyManifest } from '../scripts/verify-manifest.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BLUEPRINT_DIR = path.resolve(__dirname, '..')
const DIST_DIR = path.join(BLUEPRINT_DIR, 'dist')

const MARKDOWN_FILES = [
  '00-README.md',
  'operating-desk-architecture.md',
  'coding-tool-comparison-matrix.md',
  'offer-and-waitlist-ladder.md',
  'polar-fulfillment-checklist.md',
  'product-kit.md',
  'service-kit.md',
  'system-kit.md',
]

const BANNED_PATTERNS = [
  { name: 'higgsfield', re: /\bhiggsfield\b/i },
  { name: 'countdown-scarcity', re: /\b(only \d+ (left|remaining)|offer expires in \d+|last chance before|act now before it disappears)\b/i },
  { name: 'fake-testimonial-or-income-guarantee', re: /\b(verified testimonial|guaranteed income|guaranteed revenue|autopilot income|effortless passive)\b/i },
  { name: 'oracle-current-employer', re: /\b(currently (?:at|with) oracle|works? at oracle|working at oracle|principal ai architect at oracle|oracle employee)\b/i },
]

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex')
}

function runPythonJson(script, args = []) {
  const res = spawnSync('python', ['-c', script, ...args], { encoding: 'utf8' })
  assert.equal(res.status, 0, `Python failed (exit ${res.status}):\n${res.stderr}\n${res.stdout}`)
  return JSON.parse(res.stdout)
}

test('recurring-payer-catalog.csv has 19 verified non-Higgsfield rows and passes catalog-check', () => {
  const csvPath = path.join(BLUEPRINT_DIR, 'recurring-payer-catalog.csv')
  assert.equal(existsSync(csvPath), true, 'recurring-payer-catalog.csv must exist')
  const csvText = readFileSync(csvPath, 'utf8')
  assert.equal(/\bhiggsfield\b/i.test(csvText), false, 'recurring-payer-catalog.csv must not contain Higgsfield')

  const report = analyzeCatalog(csvText, { asOfDate: '2026-12-07', maxAgeDays: 120 })
  assert.equal(report.ok, true, report.errors.join('; '))
  assert.equal(report.summary.total, 19, 'catalog must preserve 19 rows')
  assert.equal(report.stale.length, 0, `stale catalog rows: ${JSON.stringify(report.stale)}`)
})

test('all 8 blueprint markdown files and HTML Atlas pass strict claims-audit and banned-term checks', () => {
  const atlasPath = path.join(DIST_DIR, 'gencreator-income-atlas.html')
  assert.equal(existsSync(atlasPath), true, 'dist/gencreator-income-atlas.html must exist')

  const targetPaths = [
    ...MARKDOWN_FILES.map((name) => path.join(BLUEPRINT_DIR, name)),
    atlasPath,
  ]
  for (const fp of targetPaths) {
    assert.equal(existsSync(fp), true, `Missing blueprint file: ${fp}`)
    const content = readFileSync(fp, 'utf8')
    for (const { name, re } of BANNED_PATTERNS) {
      assert.equal(re.test(content), false, `${path.basename(fp)} matched banned pattern "${name}"`)
    }
  }

  const strictReport = auditFiles(targetPaths, { strict: true })
  assert.equal(strictReport.ok, true, `claims-audit --strict failed: ${JSON.stringify(strictReport.findings)}`)
})

test('HTML Atlas is a valid self-contained interactive document with valid embedded JSON', () => {
  const atlasPath = path.join(DIST_DIR, 'gencreator-income-atlas.html')
  const html = readFileSync(atlasPath, 'utf8')

  assert.match(html, /<!doctype html>|<html[\s>]/i, 'must be valid HTML5 document')
  assert.match(html, /<style[\s>]/i, 'must embed inline CSS')
  assert.match(html, /@media\s+print/i, 'must include print stylesheet rules')
  assert.match(html, /<svg[\s>]/i, 'must include inline SVG diagram')
  assert.match(html, /<(input|select|button)\b/i, 'must include interactive controls')

  const jsonBlocks = [...html.matchAll(/<script[^>]*type=["']application\/json["'][^>]*>([\s\S]*?)<\/script>/gi)]
  assert.ok(jsonBlocks.length >= 1, 'Atlas must embed at least one <script type="application/json"> data block')

  const parsedBlocks = jsonBlocks.map((m, idx) => {
    try {
      return JSON.parse(m[1])
    } catch (err) {
      assert.fail(`Embedded JSON block #${idx + 1} is invalid JSON: ${err.message}`)
    }
  })

  const serialized = JSON.stringify(parsedBlocks)
  assert.equal(/\bhiggsfield\b/i.test(serialized), false, 'Atlas JSON data must not reference Higgsfield')
  assert.ok(serialized.length > 500, 'Atlas JSON payload should contain real catalog/economics data')
  assert.equal(auditText(html, 'gencreator-income-atlas.html').filter((f) => f.severity === 'error').length, 0)
})

test('XLSX workbook is valid OOXML with multi-sheet structure, real formulas, and zero formula injection', () => {
  const xlsxPath = path.join(DIST_DIR, 'gencreator-income-workbook.xlsx')
  assert.equal(existsSync(xlsxPath), true, 'dist/gencreator-income-workbook.xlsx must exist')

  const pyInspect = `
import json, sys, zipfile, xml.etree.ElementTree as ET

path = sys.argv[1]
with zipfile.ZipFile(path, 'r') as zf:
    bad = zf.testzip()
    if bad is not None:
        raise AssertionError(f'Corrupt zip entry: {bad}')
    names = zf.namelist()
    required = ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/styles.xml']
    for req in required:
        if req not in names:
            raise AssertionError(f'Missing OOXML part: {req}')
    sheets = [n for n in names if n.startswith('xl/worksheets/sheet') and n.endswith('.xml')]
    if len(sheets) < 3:
        raise AssertionError(f'Expected >= 3 worksheets, found {sheets}')

    formulas = []
    injection_hits = []
    higgsfield_hits = []

    for name in names:
        if not name.endswith('.xml') and not name.endswith('.rels'):
            continue
        raw = zf.read(name).decode('utf-8')
        if 'higgsfield' in raw.lower():
            higgsfield_hits.append(name)
        root = ET.fromstring(raw)
        for elem in root.iter():
            tag = elem.tag.split('}')[-1]
            if tag == 'f' and elem.text and elem.text.strip():
                formulas.append((name, elem.text.strip()))
            if tag == 't' and elem.text is not None:
                val = elem.text.lstrip()
                if val.startswith(('=', '+', '-', '@')):
                    # Allow genuine negative numbers if ever placed as text? No, numeric negatives belong in <v>, not <t>.
                    # Flag formula-injection prefixes in string text cells unless it is a pure negative number or non-formula label.
                    if not (val[0] == '-' and len(val) > 1 and val[1:].replace('.', '', 1).isdigit()):
                        injection_hits.append((name, elem.text[:40]))

    print(json.dumps({
        'sheetCount': len(sheets),
        'formulaCount': len(formulas),
        'sampleFormulas': formulas[:5],
        'injectionHits': injection_hits,
        'higgsfieldHits': higgsfield_hits,
    }))
`
  const result = runPythonJson(pyInspect, [xlsxPath])
  assert.ok(result.sheetCount >= 3, `Expected >= 3 sheets, got ${result.sheetCount}`)
  assert.ok(result.formulaCount >= 3, `Expected real Excel <f> formulas, got ${result.formulaCount}`)
  assert.deepEqual(result.injectionHits, [], `Formula injection prefix detected in text cells: ${JSON.stringify(result.injectionHits)}`)
  assert.deepEqual(result.higgsfieldHits, [], `Higgsfield found in workbook XML: ${JSON.stringify(result.higgsfieldHits)}`)
})

test('PDF deliverable has valid PDF 1.4+ structure, xref table, page objects, and non-empty text stream', () => {
  const pdfPath = path.join(DIST_DIR, 'gencreator-income-blueprint-v4.2.pdf')
  assert.equal(existsSync(pdfPath), true, 'dist/gencreator-income-blueprint-v4.2.pdf must exist')

  const pyPdfInspect = `
import json, re, sys, zlib

with open(sys.argv[1], 'rb') as f:
    data = f.read()

if not data.startswith(b'%PDF-1.'):
    raise AssertionError('Missing %PDF-1. header')
stripped = data.rstrip()
if not stripped.endswith(b'%%EOF'):
    raise AssertionError('Missing %%EOF trailer')
if b'xref' not in data:
    raise AssertionError('Missing xref table')

pages = re.findall(rb'/Type\\s*/Page(?!s)\\b', data)
if len(pages) < 2:
    raise AssertionError(f'Expected >= 2 PDF page objects, found {len(pages)}')

# Extract text streams (uncompressed or FlateDecode)
decoded_chunks = []
for m in re.finditer(rb'stream\\r?\\n(.*?)\\r?\\nendstream', data, re.S):
    chunk = m.group(1)
    try:
        chunk = zlib.decompress(chunk)
    except Exception:
        pass
    decoded_chunks.append(chunk)

combined = b'\\n'.join(decoded_chunks)
has_text_ops = (b'BT' in combined and b'ET' in combined and (b'Tj' in combined or b'TJ' in combined))
if not has_text_ops:
    raise AssertionError('PDF streams lack BT/ET/Tj text operators')

if b'higgsfield' in data.lower() or b'higgsfield' in combined.lower():
    raise AssertionError('PDF contains banned term Higgsfield')

print(json.dumps({
    'bytes': len(data),
    'pageCount': len(pages),
    'streamCount': len(decoded_chunks),
    'hasTextOps': has_text_ops,
}))
`
  const info = runPythonJson(pyPdfInspect, [pdfPath])
  assert.ok(info.bytes > 2000, `PDF unexpectedly small (${info.bytes} bytes)`)
  assert.ok(info.pageCount >= 2, `Expected multi-page PDF, got ${info.pageCount}`)
  assert.equal(info.hasTextOps, true)
})

test('MANIFEST.json verifies cleanly and ZIP bundle + CHECKSUMS.sha256 pass integrity checks', () => {
  const manifestPath = path.join(BLUEPRINT_DIR, 'MANIFEST.json')
  const report = verifyManifest(manifestPath)
  assert.equal(report.ok, true, JSON.stringify(report.results.filter((r) => !r.ok)))

  const zipPath = path.join(DIST_DIR, 'gencreator-studio-income-kit-v4.2.zip')
  const checksumPath = path.join(DIST_DIR, 'CHECKSUMS.sha256')
  assert.equal(existsSync(zipPath), true, 'dist/gencreator-studio-income-kit-v4.2.zip must exist')
  assert.equal(existsSync(checksumPath), true, 'dist/CHECKSUMS.sha256 must exist')

  const pyZipInspect = `
import json, sys, zipfile

with zipfile.ZipFile(sys.argv[1], 'r') as zf:
    bad = zf.testzip()
    if bad is not None:
        raise AssertionError(f'Corrupt zip entry: {bad}')
    names = zf.namelist()
    higgsfield_hits = []
    for n in names:
        if n.endswith(('.md', '.csv', '.html', '.json', '.mjs', '.py', '.txt')):
            content = zf.read(n).decode('utf-8', errors='replace')
            if 'higgsfield' in content.lower():
                higgsfield_hits.append(n)
    print(json.dumps({'count': len(names), 'names': names, 'higgsfieldHits': higgsfield_hits}))
`
  const zipInfo = runPythonJson(pyZipInspect, [zipPath])
  assert.ok(zipInfo.count >= 12, `Expected >= 12 entries in ZIP, got ${zipInfo.count}`)
  assert.deepEqual(zipInfo.higgsfieldHits, [], `Higgsfield found inside ZIP: ${zipInfo.higgsfieldHits.join(', ')}`)
  assert.ok(zipInfo.names.some((n) => n.endsWith('gencreator-income-atlas.html')), 'ZIP must include HTML Atlas')
  assert.ok(zipInfo.names.some((n) => n.endsWith('gencreator-income-workbook.xlsx')), 'ZIP must include XLSX workbook')
  assert.ok(zipInfo.names.some((n) => n.endsWith('gencreator-income-blueprint-v4.2.pdf')), 'ZIP must include PDF blueprint')
  assert.ok(zipInfo.names.some((n) => n.endsWith('recurring-payer-catalog.csv')), 'ZIP must include 19-row CSV')
  assert.ok(zipInfo.names.some((n) => n.endsWith('MANIFEST.json')), 'ZIP must include MANIFEST.json')

  const checksumLines = readFileSync(checksumPath, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  assert.ok(checksumLines.length >= 1, 'CHECKSUMS.sha256 must contain at least one digest')

  let matchedZipDigest = false
  for (const line of checksumLines) {
    const m = /^([0-9a-f]{64})\s+[* ]?(.+)$/i.exec(line)
    assert.ok(m, `Invalid sha256 line format: ${line}`)
    const [, expectedHex, relName] = m
    const candidates = [
      path.join(DIST_DIR, relName),
      path.join(BLUEPRINT_DIR, relName),
      path.join(DIST_DIR, path.basename(relName)),
    ]
    const target = candidates.find((c) => existsSync(c))
    assert.ok(target, `Checksummed file not found on disk: ${relName}`)
    const actualHex = sha256File(target)
    assert.equal(actualHex, expectedHex.toLowerCase(), `SHA-256 mismatch for ${relName}`)
    if (path.resolve(target) === path.resolve(zipPath)) matchedZipDigest = true
  }
  assert.equal(matchedZipDigest, true, 'CHECKSUMS.sha256 must verify gencreator-studio-income-kit-v4.2.zip')
})
