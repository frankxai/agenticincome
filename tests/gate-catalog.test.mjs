import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { GET } from '../app/api/gates/route.ts'
import catalog from '../products/catalog.json' with { type: 'json' }
import discovery from '../public/.well-known/agent.json' with { type: 'json' }

test('existing discovery leads to one free experience with a checkable public artifact', async () => {
  const endpoint = new URL(discovery.discovery.gateCatalog)
  assert.equal(endpoint.pathname, '/api/gates')
  const response = await GET()
  assert.equal(response.status, 200)
  const { protocolVersion, gates } = await response.json()
  assert.equal(protocolVersion, '1.0.0')
  assert.equal(gates.length, 1)
  const [gate] = gates
  assert.equal(gate.id, 'agenticincome.starter-kit')
  assert.equal(gate.productRef, 'starter-kit')
  const source = catalog.products.find(product => product.id === gate.productRef)
  assert.equal(gate.interaction.url, new URL(source.delivery.path, endpoint).href)
  assert.equal(gate.entitlement.scope, source.license)
  assert.deepEqual(gate.cost, { currency: 'USD', customerMinorUnits: 0, operatorMinorUnits: null })
  assert.equal(gate.nextExperience.url, new URL('/offers/blueprint', endpoint).href)
  assert.equal(gate.completion.event, 'artifact.verified')
  const file = gate.completion.artifact
  const fileUrl = new URL(file.url)
  assert.equal(fileUrl.origin, endpoint.origin)
  assert.equal(fileUrl.pathname, '/downloads/agentic-income-starter-kit.md')
  const bytes = await readFile(new URL('../public' + fileUrl.pathname, import.meta.url))
  assert.equal(bytes.length, file.bytes)
  assert.equal(createHash('sha256').update(bytes).digest('hex'), file.sha256)
  assert.match(bytes.toString('utf8'), /First Loop Checklist/)
})

test('changing the canonical price closes free discovery without publishing a paid entry', async () => {
  const product = catalog.products.find(p => p.id === 'starter-kit')
  const prior = product.price_cents
  try {
    product.price_cents = 1
    assert.deepEqual((await (await GET()).json()).gates, [])
  } finally {
    product.price_cents = prior
  }
})
