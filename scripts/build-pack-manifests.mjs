#!/usr/bin/env node

import { readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const root = process.cwd()

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

function readDiskItem(diskPath, { displayPath = diskPath, kind = 'markdown', badge, excerptLines = 20, protectedDeliverable = true, previewPath, previewRecords }) {
  const abs = path.join(root, diskPath)
  const bytes = statSync(abs).size
  const raw = readFileSync(abs, 'utf8')
  const normalized = raw.replace(/\r\n/g, '\n')
  const content = normalized.trimEnd()
  const contentLines = content ? content.split('\n') : []
  const meaningfulContent = contentLines.map((line) => line.trim()).filter(Boolean)
  const lines = normalized.split('\n')
  if (lines.length > 1 && lines[lines.length - 1] === '') {
    lines.pop()
  }
  let excerpt
  if (previewPath) {
    const sample = readFileSync(path.join(root, previewPath), 'utf8')
      .replace(/\r\n/g, '\n').trimEnd().split('\n')
    if (protectedDeliverable && sample.length >= lines.length) {
      throw new Error(`Public sample must be shorter than protected deliverable: ${diskPath}`)
    }
    if (protectedDeliverable && kind === 'csv' && (
      !Number.isSafeInteger(previewRecords) || previewRecords < 1 ||
      sample.length !== previewRecords + 1 ||
      sample.some((line, index) => line !== lines[index])
    )) {
      throw new Error(`Protected CSV preview must contain its header and exactly ${previewRecords} leading records: ${diskPath}`)
    }
    if (protectedDeliverable && sample.some((line, index) => line !== lines[index])) {
      throw new Error(`Protected preview must be a leading source sample: ${diskPath}`)
    }
    excerpt = sample
  } else {
    if (protectedDeliverable && meaningfulContent.length <= excerptLines) {
      throw new Error(`Protected deliverable needs an explicit partial sample: ${diskPath}`)
    }
    excerpt = lines.slice(0, Math.min(excerptLines, lines.length))
  }
  if (protectedDeliverable) {
    const meaningfulExcerpt = excerpt.map((line) => line.trim()).filter(Boolean)
    if (meaningfulExcerpt.length > Math.floor(meaningfulContent.length / 2)) {
      throw new Error(`Protected preview exceeds half the source lines: ${diskPath}`)
    }
    if (Buffer.byteLength(meaningfulExcerpt.join('\n'), 'utf8') > Math.floor(Buffer.byteLength(meaningfulContent.join('\n'), 'utf8') / 2)) {
      throw new Error(`Protected preview exceeds half the source bytes: ${diskPath}`)
    }
  }
  return {
    path: displayPath,
    diskPath,
    bytes,
    sizeLabel: formatSize(bytes),
    kind,
    badge,
    totalLines: lines.length,
    excerpt,
  }
}

const catalog = JSON.parse(readFileSync(path.join(root, 'products/catalog.json'), 'utf8'))
const blueprintCatalog = catalog.products.find((p) => p.id === 'blueprint')
const blueprintPreviewRecords = 2
const blueprintBadges = {
  'products/blueprint/00-README.md': 'Entry guide',
  'products/blueprint/operating-desk-architecture.md': 'Desk & cadence',
  'products/blueprint/coding-tool-comparison-matrix.md': 'Tool matrix & MDX',
  'products/blueprint/recurring-payer-catalog.csv': `${blueprintPreviewRecords}-row CSV sample`,
  'products/blueprint/offer-and-waitlist-ladder.md': 'Offer ladder & schema',
  'products/blueprint/polar-fulfillment-checklist.md': 'Polar gate checklist',
  'products/blueprint/MANIFEST.json': 'SHA-256 manifest',
}

function inferKind(diskPath) {
  if (diskPath.endsWith('.csv')) return 'csv'
  if (diskPath.endsWith('.json')) return 'json'
  return 'markdown'
}

// The paid Blueprint files are delivered privately (Polar file downloads) and are
// not in the current tree. Each item is built from a committed leading-line preview
// plus the recorded byte/line counts in products/blueprint/paid-hashes.json.
const BLUEPRINT_PREVIEW_MAX_LINES = 20
const BLUEPRINT_PREVIEW_MAX_RATIO = 0.4

function blueprintPreviewPath(diskPath) {
  if (diskPath === 'products/blueprint/recurring-payer-catalog.csv') {
    return 'products/blueprint/previews/recurring-payer-catalog.sample.csv'
  }
  return `products/blueprint/previews/${path.basename(diskPath)}.preview`
}

function readPrivateDeliverable(diskPath, record, { kind, badge, previewRecords }) {
  if (!record) throw new Error(`Missing paid-hashes.json record for delivered file: ${diskPath}`)
  for (const key of ['bytes', 'lines']) {
    if (!Number.isSafeInteger(record[key]) || record[key] < 1) {
      throw new Error(`paid-hashes.json record has an invalid ${key}: ${diskPath}`)
    }
  }
  if (!/^[0-9a-f]{64}$/.test(record.sha256 || '')) {
    throw new Error(`paid-hashes.json record has an invalid sha256: ${diskPath}`)
  }
  const previewPath = blueprintPreviewPath(diskPath)
  const raw = readFileSync(path.join(root, previewPath), 'utf8')
  const excerpt = raw.replace(/\r\n/g, '\n').split('\n')
  if (excerpt.length > 1 && excerpt[excerpt.length - 1] === '') excerpt.pop()
  const previewBytes = Buffer.byteLength(raw, 'utf8')
  if (excerpt.length === 0 || (excerpt.length === 1 && excerpt[0] === '')) {
    throw new Error(`Private deliverable preview is empty: ${previewPath}`)
  }
  if (excerpt.length > BLUEPRINT_PREVIEW_MAX_LINES) {
    throw new Error(`Private deliverable preview exceeds ${BLUEPRINT_PREVIEW_MAX_LINES} lines: ${previewPath}`)
  }
  if (excerpt.length >= record.lines * BLUEPRINT_PREVIEW_MAX_RATIO) {
    throw new Error(`Private deliverable preview exceeds 40% of the source lines: ${previewPath}`)
  }
  if (previewBytes >= record.bytes * BLUEPRINT_PREVIEW_MAX_RATIO) {
    throw new Error(`Private deliverable preview exceeds 40% of the source bytes: ${previewPath}`)
  }
  if (kind === 'csv' && excerpt.length !== previewRecords + 1) {
    throw new Error(`Private CSV preview must contain its header and exactly ${previewRecords} records: ${previewPath}`)
  }
  return {
    path: diskPath,
    diskPath,
    previewPath,
    bytes: record.bytes,
    sizeLabel: formatSize(record.bytes),
    kind,
    badge,
    totalLines: record.lines,
    excerpt,
  }
}

const blueprintHashes = JSON.parse(readFileSync(path.join(root, 'products/blueprint/paid-hashes.json'), 'utf8'))
const blueprintHashByPath = new Map(blueprintHashes.files.map((f) => [f.path, f]))
if (blueprintHashes.files.length !== blueprintCatalog.delivery.files.length) {
  throw new Error('paid-hashes.json must record exactly the files listed in catalog.json blueprint.delivery.files')
}

const blueprintFiles = blueprintCatalog.delivery.files.map((diskPath) =>
  readPrivateDeliverable(diskPath, blueprintHashByPath.get(diskPath), {
    kind: inferKind(diskPath),
    badge: blueprintBadges[diskPath] || 'Delivered file',
    previewRecords: diskPath.endsWith('.csv') ? blueprintPreviewRecords : undefined,
  })
)
const blueprintTotalBytes = blueprintFiles.reduce((sum, f) => sum + f.bytes, 0)

const starterFiles = [
  readDiskItem('public/downloads/agentic-income-starter-kit.md', {
    protectedDeliverable: false,
    displayPath: 'downloads/agentic-income-starter-kit.md',
    badge: 'Live download',
    excerptLines: 22,
  }),
  readDiskItem('products/starter-kit/PRODUCT.md', {
    protectedDeliverable: false,
    badge: 'Package spec',
    excerptLines: 18,
  }),
]
const starterTotalBytes = starterFiles.reduce((sum, f) => sum + f.bytes, 0)

const freeKits = JSON.parse(readFileSync(path.join(root, 'products/free-kits.json'), 'utf8')).kits
// The files worth reading first. The zip holds every file named in products/free-kits.json.
function readKit(slug, badges) {
  const kit = freeKits.find((item) => item.slug === slug)
  return {
    archiveName: `${slug}.zip`,
    totalFilesLabel: `${kit.files.length} files, ${Object.keys(badges).length} shown`,
    totalSizeLabel: formatSize(kit.bytes),
    files: Object.entries(badges).map(([file, badge]) => {
      if (!kit.files.includes(file)) throw new Error(`${file} is not in ${slug}.zip`)
      return readDiskItem(`products/${slug}/kit/${file}`, { protectedDeliverable: false, displayPath: file, kind: inferKind(file), badge, excerptLines: 24 })
    }),
  }
}

const vibeKit = readKit('vibe-os-pack', {
  'START-HERE.md': 'Start here', 'tools/vibe-prompt-generator.py': 'Prompt generator', 'skills/suno-prompt-architect.md': 'Prompt guide',
  'docs/QUICK_REFERENCE.md': 'Quick reference', 'docs/music-psychology-research.md': 'Research notes', 'examples/generate_meditation_session.sh': 'Example session',
})
const claimsKit = readKit('claims-guard-pack', {
  'START-HERE.md': 'Start here', 'SKILL.md': 'The five checks', 'scripts/claims-guard.mjs': 'Command',
  'fixtures/failing-launch-page.md': 'Page that fails', 'fixtures/clean-launch-page.md': 'Page that passes', 'ci/claims-guard.yml': 'GitHub check',
})
const abosKit = readKit('abos-pack-bundle', {
  'START-HERE.md': 'Start here', 'claims-guard-pack/SKILL.md': 'Claims Guard', 'business-intelligence-pack/SKILL.md': 'Business Intelligence',
  'design-contract-pack/SKILL.md': 'Design Contract', 'weekly-rhythm-pack/SKILL.md': 'Weekly Rhythm', 'registry.json': 'Index',
})

const teamFiles = [
  readDiskItem('products/agent-team-pro/PRODUCT.md', {
    protectedDeliverable: false,
    badge: 'Roadmap spec',
    excerptLines: 17,
  }),
]

const intelFiles = [
  readDiskItem('products/private-intel/2026-06-BRIEF.md', {
    protectedDeliverable: false,
    badge: 'Sample brief',
    excerptLines: 24,
  }),
]

const sprintFiles = [
  readDiskItem('products/implementation-sprint/PRODUCT.md', {
    protectedDeliverable: false,
    badge: 'Sprint scope spec',
    excerptLines: 26,
  }),
]

const manifests = {
  'starter-kit': {
    slug: 'starter-kit',
    previewMode: 'deliverable-files',
    archiveName: 'agentic-income-starter-kit.md',
    totalFilesLabel: `${starterFiles.length} delivered files`,
    totalSizeLabel: formatSize(starterTotalBytes),
    licenseShort: 'Free personal business use',
    plateSvg: '/images/products/plate-starter-kit.svg',
    skipIf:
      'Skip this if you want mass-generated articles for tools you have never tested or an automated revenue scheme.',
    buyIf:
      'Start here if you have firsthand experience in one tool category and want a 30-minute structure for your first honest comparison and email capture.',
    files: starterFiles,
  },
  'vibe-os-pack': {
    slug: 'vibe-os-pack',
    previewMode: 'deliverable-files',
    ...vibeKit,
    licenseShort: 'FSL-1.1 licence',
    plateSvg: '/images/products/plate-vibe-os-pack.svg',
    skipIf:
      'Skip this if you want a tool that makes the music itself, or any medical or therapeutic effect. It writes prompts and mixes tones.',
    buyIf:
      'Pick this if you make music with Suno and want the same prompt structure every time.',
  },
  'claims-guard-pack': {
    slug: 'claims-guard-pack',
    previewMode: 'deliverable-files',
    ...claimsKit,
    licenseShort: 'MIT licence',
    plateSvg: '/images/products/plate-claims-guard-pack.svg',
    skipIf:
      'Skip this if you need a lawyer. It checks wording and never gives legal advice.',
    buyIf:
      'Pick this if you publish sales pages, posts or emails and want risky claims marked before they go out.',
  },
  blueprint: {
    slug: 'blueprint',
    previewMode: 'deliverable-files',
    archiveName: 'agentic-income-operating-desk-v3',
    totalFilesLabel: `${blueprintFiles.length} delivered files`,
    totalSizeLabel: formatSize(blueprintTotalBytes),
    licenseShort: 'Personal commercial license',
    plateSvg: '/images/products/plate-blueprint.svg',
    skipIf:
      'Skip this if you want video lectures, a chat community, private consulting, or guaranteed earnings predictions. Every financial table inside is a labeled scenario with named assumptions.',
    buyIf:
      'Pick this when you want the complete 7-file operating desk: git workspace and cadence, dated coding-tool comparison matrix, 12-row recurring-payer CSV, 4-stage offer ladder, and fail-closed Polar.sh checklist.',
    files: blueprintFiles,
  },
  'abos-pack-bundle': {
    slug: 'abos-pack-bundle',
    previewMode: 'deliverable-files',
    ...abosKit,
    licenseShort: 'MIT licence',
    plateSvg: '/images/products/plate-abos-pack-bundle.svg',
    skipIf:
      'Skip this if you want an app with a login. These are files your AI tool reads.',
    buyIf:
      'Pick this if you already work with an AI coding tool and want it to follow your rules.',
  },
  'agent-team-pro': {
    slug: 'agent-team-pro',
    previewMode: 'product-specification',
    archiveName: 'products/agent-team-pro/PRODUCT.md',
    totalFilesLabel: 'Roadmap specification · payload in assembly',
    totalSizeLabel: `${teamFiles[0].sizeLabel} spec`,
    licenseShort: 'Personal license + 12 mo updates',
    plateSvg: '/images/products/plate-agent-team-pro.svg',
    skipIf:
      'Skip this if you have not shipped your first single-pack or comparison workflow yet, or if you want unmonitored agents executing spend or external messages.',
    buyIf:
      'This is for you if you run multiple AI coding tools across isolated git branches and want bounded maker and independent-reviewer loop templates.',
    files: teamFiles,
  },
  'private-intel': {
    slug: 'private-intel',
    previewMode: 'sample-issue',
    archiveName: 'products/private-intel/2026-06-BRIEF.md',
    totalFilesLabel: '1 sample brief · monthly cadence',
    totalSizeLabel: `${intelFiles[0].sizeLabel} sample`,
    licenseShort: 'Personal subscription · Cancel anytime',
    plateSvg: '/images/products/plate-private-intel.svg',
    skipIf:
      'Skip this if you are still setting up your first page (use the free Starter Kit first) or if you want daily hype news digests rather than monthly catalog diffs.',
    buyIf:
      'Request access if you already maintain comparison or product routes and want monthly partner-term drift, watchlist notes, and structured Q&A.',
    files: intelFiles,
  },
  'implementation-sprint': {
    slug: 'implementation-sprint',
    previewMode: 'product-specification',
    archiveName: 'products/implementation-sprint/PRODUCT.md',
    totalFilesLabel: 'Sprint scope specification · git handoff checklist',
    totalSizeLabel: `${sprintFiles[0].sizeLabel} spec`,
    licenseShort: 'Buyer owns 100% of repo & code',
    plateSvg: '/images/products/plate-implementation-sprint.svg',
    skipIf:
      'Skip this if you want an open-ended strategy deck without code, or if you have not yet identified a concrete workflow or audience to build around.',
    buyIf:
      'Request a scoped plan when you have an active product or content workflow and want an isolated git branch, local quality gates, and a verified Vercel preview handed over cleanly.',
    files: sprintFiles,
  },
}

const out = `// AUTO-GENERATED by scripts/build-pack-manifests.mjs from verified files on disk.
// Do not invent file paths, byte counts, line counts, or excerpts by hand.

export type PackFileItem = {
  path: string
  diskPath: string
  bytes: number
  sizeLabel: string
  kind: 'markdown' | 'skill' | 'json' | 'script' | 'csv'
  badge: string
  previewPath?: string
  totalLines: number
  excerpt: string[]
}

export type PackPreviewMode = 'deliverable-files' | 'sample-issue' | 'product-specification'

export type PackManifest = {
  slug: string
  previewMode: PackPreviewMode
  archiveName: string
  totalFilesLabel: string
  totalSizeLabel: string
  licenseShort: string
  plateSvg: string
  skipIf: string
  buyIf: string
  files: PackFileItem[]
}

export const PACK_MANIFESTS: Record<string, PackManifest> = ${JSON.stringify(manifests, null, 2)}

export function getPackManifest(slug: string): PackManifest | undefined {
  return PACK_MANIFESTS[slug]
}
`

writeFileSync(path.join(root, 'lib/pack-manifests.ts'), out, 'utf8')
console.log('Generated lib/pack-manifests.ts from verified disk deliverables.')
