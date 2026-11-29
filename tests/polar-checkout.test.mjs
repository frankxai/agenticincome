import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const catalogPath = path.join(process.cwd(), 'products', 'catalog.json')
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))

const PURCHASABLE_STATUS_PREFIX = 'for sale'

function catalogRefusal(product) {
  if (product.price_cents === 0) return 'free_product'
  if (!product.status.trim().toLowerCase().startsWith(PURCHASABLE_STATUS_PREFIX)) {
    return 'checkout_gated'
  }
  return null
}

test('catalog contains all expected products', () => {
  const ids = catalog.products.map((p) => p.id)
  assert.ok(ids.includes('starter-kit'))
  assert.ok(ids.includes('blueprint'))
  assert.ok(ids.includes('private-intel'))
  assert.ok(ids.includes('agent-team-pro'))
})

test('blueprint catalog status is flipped to for sale', () => {
  const blueprint = catalog.products.find((p) => p.id === 'blueprint')
  assert.ok(blueprint)
  assert.equal(blueprint.price_cents, 6700)
  assert.ok(blueprint.status.toLowerCase().startsWith('for sale'))
  assert.equal(catalogRefusal(blueprint), null)
})

test('starter-kit is free and refused for sale', () => {
  const starter = catalog.products.find((p) => p.id === 'starter-kit')
  assert.ok(starter)
  assert.equal(catalogRefusal(starter), 'free_product')
})

test('gated products remain gated', () => {
  const privateIntel = catalog.products.find((p) => p.id === 'private-intel')
  assert.ok(privateIntel)
  assert.equal(catalogRefusal(privateIntel), 'checkout_gated')
})

test('founding cohort is staged, EUR-priced, and refused for sale', () => {
  const founding = catalog.products.find((p) => p.id === 'founding-cohort')
  assert.ok(founding, 'founding-cohort needs a catalog row')
  assert.equal(founding.price_cents, 14900)
  assert.equal(founding.currency, 'eur', 'price_cents 14900 must be declared as EUR')
  assert.equal(founding.interval, null)
  // Staged status must NOT start with "for sale": checkout stays fail-closed
  // until the status is flipped by Frank's publication yes.
  assert.ok(!founding.status.trim().toLowerCase().startsWith('for sale'))
  assert.equal(catalogRefusal(founding), 'checkout_gated')
})

test('every catalog row declares a known currency (or none, meaning USD)', () => {
  for (const product of catalog.products) {
    assert.ok(
      product.currency === undefined || product.currency === 'usd' || product.currency === 'eur',
      `${product.id} has unsupported currency ${product.currency}`,
    )
  }
})

test('founding cohort maps to its own Polar product env key', () => {
  const polarSource = readFileSync(path.join(process.cwd(), 'lib', 'polar.ts'), 'utf8')
  assert.match(polarSource, /'founding-cohort': 'POLAR_PRODUCT_ID_FOUNDING_COHORT'/)
})
