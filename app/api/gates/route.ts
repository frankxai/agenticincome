import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import catalog from '../../../products/catalog.json' with { type: 'json' }
import { site } from '../../../lib/site.ts'

export const dynamic = 'force-static'

const schemaPath = '/schemas/gate-catalog-v1.json'
const downloadPath = '/downloads/agentic-income-starter-kit.md'
const url = (path: string) => new URL(path, site.url).href

/** Build a portable discovery document from the same release as the public file. */
export async function GET() {
  const kit = catalog.products.find((product) => product.id === 'starter-kit')
  const gates = []
  if (kit?.price_cents === 0 && kit.delivery.type === 'on-site' &&
      kit.delivery.path === '/delivery/starter-kit' && /^free\b/i.test(kit.status)) {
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
      interaction: { type: 'guided-download', url: url(kit.delivery.path) },
      requiredCapabilities: ['http.get', 'sha256.verify'],
      completion: {
        criteria: ['Retrieve the Markdown file and verify its byte length and SHA-256.'],
        event: 'artifact.verified',
        artifact: {
          url: url(downloadPath),
          mediaType: 'text/markdown',
          bytes: file.byteLength,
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
      Link: '<' + url(schemaPath) + '>; rel="describedby"; type="application/schema+json"',
    },
  })
}
