import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import catalog from '../../../products/catalog.json' with { type: 'json' }
import { site } from '../../../lib/site.ts'

export const dynamic = 'force-static'

const schemaPath = '/schemas/gate-catalog-v1.json'
const downloadPath = '/downloads/agentic-income-starter-kit.md'
const url = (path: string) => new URL(path, site.url).href

/** Explicit allowlist of published free release states. Prefix matching is unsafe because "free — withdrawn" must fail closed. */
export const PUBLISHED_FREE_STATUSES = new Set([
  'free — delivered on-site, never sold through checkout',
])

const NON_PUBLISHED_MARKERS = /\b(withdrawn|retired|archived|draft|paused|unpublished|sunset)\b/i

export interface GateCatalogProduct {
  id: string
  name: string
  price_cents: number
  status: string
  license: string
  delivery?: {
    type?: string
    path?: string
  }
}

export function isPublishedFreeGate(kit: GateCatalogProduct | undefined): kit is GateCatalogProduct {
  if (!kit) return false
  if (kit.price_cents !== 0) return false
  if (kit.delivery?.type !== 'on-site' || kit.delivery?.path !== '/delivery/starter-kit') return false
  const normalizedStatus = kit.status.trim()
  if (NON_PUBLISHED_MARKERS.test(normalizedStatus)) return false
  return PUBLISHED_FREE_STATUSES.has(normalizedStatus)
}

/** Build a portable discovery document from the same release as the public file. */
export async function GET() {
  const kit = catalog.products.find((product) => product.id === 'starter-kit') as
    | GateCatalogProduct
    | undefined
  const gates = []
  if (isPublishedFreeGate(kit)) {
    // Only this explicit public asset is eligible. Never read a delivery file path from the catalog.
    const file = await readFile(join(process.cwd(), 'public', downloadPath))
    if (file.byteLength === 0) throw new Error('Starter Kit release artifact is empty')
    gates.push({
      id: 'agenticincome.starter-kit',
      displayName: kit.name,
      productRef: kit.id,
      audience: ['Independent creators', 'Solo founders'],
      purpose: 'Choose a comparison to write and evaluate its fit with a payer.',
      entryConditions: ['Public access. No sign-in or payment required.'],
      interaction: { type: 'guided-download', url: url(kit.delivery!.path!) },
      requiredCapabilities: ['http.get', 'sha256.verify'],
      completion: {
        criteria: ['Retrieve the Markdown file and verify its byte length and SHA-256.'],
        event: 'artifact.verified',
        artifact: {
          url: url(downloadPath),
          mediaType: 'text/markdown',
          bytes: file.byteLength,
          digestAlgorithm: 'sha256',
          sha256: createHash('sha256').update(file).digest('hex'),
        },
      },
      customerOutcome: 'Receive a reusable checklist for planning the first comparison and its next step.',
      cost: { currency: 'USD', customerMinorUnits: kit.price_cents, operatorMinorUnits: null },
      entitlement: { type: 'public', scope: kit.license },
      nextExperience: { label: 'Explore the Blueprint', url: url('/offers/blueprint') },
    })
  }

  return Response.json({ protocolVersion: '1.0.0', gates }, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Expose-Headers': 'Link',
      Link: '<' + url(schemaPath) + '>; rel="describedby"; type="application/schema+json"',
    },
  })
}
