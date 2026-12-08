import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

import { SECRETS_PLAYBOOK, renderSecretsMarkdown } from '../lib/secrets-playbook.ts'

// Read paths stay relative to this test file so the suite is checkout-location agnostic.
const read = (relPath) => readFileSync(new URL(`../${relPath}`, import.meta.url), 'utf8')

function listRepoFiles(dirRel, pattern) {
  const dirUrl = new URL(`../${dirRel}/`, import.meta.url)
  return readdirSync(dirUrl, { recursive: true })
    .map((entry) => String(entry).split(path.sep).join('/'))
    .filter((entry) => pattern.test(entry))
    .map((entry) => `${dirRel}/${entry}`)
    .sort()
}

// Banned claim language. Matched case-insensitively as a literal substring so a
// phrase cannot slip through on capitalization alone.
const BANNED_CLAIM_PHRASES = [
  'guaranteed income',
  'passive income',
  'risk-free',
  'get rich',
  'no work required',
  'autopilot income',
  'print money',
  'double your income',
  'life-changing money',
]

// A phrase that is only ever quoted as an objection (for example a page saying
// 'AI content is slop' to reject the claim) can be waived here by exact string.
// Keep this list empty unless review establishes a genuinely quoted objection.
const BANNED_CLAIM_EXEMPTIONS = []

function findBannedClaims(relPath) {
  const source = read(relPath)
  const haystack = source.toLowerCase()
  const hits = []

  for (const phrase of BANNED_CLAIM_PHRASES) {
    if (BANNED_CLAIM_EXEMPTIONS.includes(phrase)) continue
    let index = haystack.indexOf(phrase)
    while (index !== -1) {
      const line = source.slice(0, index).split('\n').length
      hits.push(`${relPath}:${line}: banned claim "${phrase}"`)
      index = haystack.indexOf(phrase, index + phrase.length)
    }
  }

  return hits
}

// Exact billing-state formulations the served copy must use.
const BILLING_STATEMENTS = [
  'checkout is not connected',
  'no card is charged',
  'no payment recorded',
  'no purchase or payment was recorded',
]

function findBillingStatement(relPaths) {
  for (const relPath of relPaths) {
    const haystack = read(relPath).toLowerCase()
    for (const statement of BILLING_STATEMENTS) {
      if (haystack.includes(statement)) {
        return { relPath, statement }
      }
    }
  }
  return null
}

const CLAIM_SOURCE_FILES = [
  'app/secrets/page.tsx',
  ...listRepoFiles('app/funnel', /\.tsx$/),
  'app/catalog/page.tsx',
  ...listRepoFiles('components', /^Funnel[^/]*\.tsx$/),
  'lib/secrets-playbook.ts',
].sort()

const FUNNEL_SURFACE_FILES = ['app/funnel/page.tsx', 'components/FunnelFlowClient.tsx']
const FULFILLMENT_SURFACE_FILES = [
  'app/funnel/fulfillment/page.tsx',
  'components/FunnelFulfillmentClient.tsx',
]

test('public and playbook copy contains no banned income-claim language', () => {
  const violations = CLAIM_SOURCE_FILES.flatMap(findBannedClaims)
  assert.deepEqual(
    violations,
    [],
    `Banned claim language found in funnel/playbook copy:\n${violations.join('\n')}`,
  )
})

test('funnel copy states checkout is not connected and no card is charged', () => {
  const evidence = findBillingStatement(FUNNEL_SURFACE_FILES)
  assert.ok(
    evidence,
    `Funnel surface (${FUNNEL_SURFACE_FILES.join(', ')}) must state one of: ${BILLING_STATEMENTS.join(' | ')}`,
  )
})

test('fulfillment copy states checkout is not connected and no card is charged', () => {
  const evidence = findBillingStatement(FULFILLMENT_SURFACE_FILES)
  assert.ok(
    evidence,
    `Fulfillment surface (${FULFILLMENT_SURFACE_FILES.join(', ')}) must state one of: ${BILLING_STATEMENTS.join(' | ')}`,
  )
})

test('every playbook chapter labels its scenario economics as illustrative, not a revenue promise', () => {
  const ILLUSTRATIVE_MARKERS = ['illustrative', 'not an earnings guarantee', 'scenario']
  const chapters = SECRETS_PLAYBOOK.chapters

  assert.ok(chapters.length > 0, 'SECRETS_PLAYBOOK.chapters must not be empty')

  for (const chapter of chapters) {
    const economics = chapter.scenarioEconomics

    assert.ok(
      Array.isArray(economics.assumptions) && economics.assumptions.length > 0,
      `${chapter.id} scenarioEconomics.assumptions must be a non-empty array`,
    )
    assert.ok(
      typeof economics.breakevenNote === 'string' && economics.breakevenNote.trim().length > 0,
      `${chapter.id} scenarioEconomics.breakevenNote must be non-empty`,
    )

    const combined = [economics.label, ...economics.assumptions, economics.breakevenNote]
      .join(' ')
      .toLowerCase()
    const marker = ILLUSTRATIVE_MARKERS.find((candidate) => combined.includes(candidate))

    assert.ok(
      marker,
      `${chapter.id} scenario economics must contain one of ${ILLUSTRATIVE_MARKERS.join(' | ')} in its label, assumptions, or breakeven note`,
    )
  }
})

test('preview markdown exports stream 01 only and never leaks chapters 02 to 06', () => {
  const preview = renderSecretsMarkdown({ chapterNumbers: ['01'] })

  const firstChapter = SECRETS_PLAYBOOK.chapters[0]
  assert.ok(
    preview.includes(firstChapter.title),
    `preview export must contain the first chapter title "${firstChapter.title}"`,
  )
  assert.ok(
    preview.includes('unlocked with the playbook'),
    'preview export must name the locked chapters instead of omitting them silently',
  )

  const lockedPhrases = SECRETS_PLAYBOOK.chapters
    .filter((chapter) => chapter.number !== '01')
    .flatMap((chapter) => [
      ...chapter.workflowSteps,
      chapter.architecture.input,
      chapter.architecture.agentWork,
      chapter.architecture.humanGate,
      chapter.architecture.customerOutput,
      ...chapter.failureModes,
      ...chapter.humanGateChecklist,
    ])

  const leaked = lockedPhrases.filter((phrase) => preview.includes(phrase))

  assert.deepEqual(
    leaked,
    [],
    `Preview export leaked protected chapter content:\n${leaked.join('\n')}`,
  )
})


test('funnel catalog price labels match priceCents and interval, with only three documented exceptions', () => {
  const catalog = JSON.parse(readFileSync(new URL('../data/funnel-catalog.json', import.meta.url), 'utf8'))

  // Non-derived labels are limited to these three items and nothing else.
  const PRICE_LABEL_EXCEPTIONS = new Map([
    ['starter-kit', 'Free'],
    ['agentic-income-skills-core', 'Free (MIT)'],
    ['implementation-sprint', 'Scoped proposal'],
  ])

  // Derive the label from cents so a price edit cannot drift from its display.
  const expectedPriceLabel = (cents, interval) => {
    assert.ok(
      Number.isInteger(cents) && cents >= 0,
      `priceCents must be a non-negative integer, received ${String(cents)}`,
    )
    assert.ok(
      interval === null || interval === 'month',
      `unsupported interval ${String(interval)}: derive its label format before adding it to the catalog`,
    )

    const dollars = cents / 100
    const base = cents % 100 === 0 ? `$${dollars}` : `$${dollars.toFixed(2)}`
    return interval === 'month' ? `${base}/mo` : base
  }

  assert.ok(Array.isArray(catalog.items) && catalog.items.length > 0, 'catalog.items must not be empty')

  const seenExceptions = new Set()

  for (const item of catalog.items) {
    if (PRICE_LABEL_EXCEPTIONS.has(item.id)) {
      assert.equal(
        item.priceLabel,
        PRICE_LABEL_EXCEPTIONS.get(item.id),
        `${item.id} priceLabel must be the documented exception "${PRICE_LABEL_EXCEPTIONS.get(item.id)}"`,
      )
      seenExceptions.add(item.id)
      continue
    }

    assert.equal(
      item.priceLabel,
      expectedPriceLabel(item.priceCents, item.interval),
      `${item.id} priceLabel "${item.priceLabel}" does not match priceCents ${item.priceCents} and interval ${String(item.interval)}`,
    )
  }

  assert.deepEqual(
    [...seenExceptions].sort(),
    [...PRICE_LABEL_EXCEPTIONS.keys()].sort(),
    'every documented price-label exception must still exist in data/funnel-catalog.json',
  )
})
