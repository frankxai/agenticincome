import assert from 'node:assert/strict'
import { after, afterEach, beforeEach, test } from 'node:test'
import { rpc } from './support/mcp-rpc.mjs'
import catalog from '../products/catalog.json' with { type: 'json' }

// The real catalog keeps the Blueprint closed. The release-switch test below
// simulates a future "for sale" status on the shared catalog object so the
// open path stays covered; afterEach always restores the real status.
const blueprintEntry = catalog.products.find((product) => product.id === 'blueprint')
const REAL_BLUEPRINT_STATUS = blueprintEntry.status
function simulateBlueprintForSale() {
  blueprintEntry.status = 'for sale - simulated in this test only'
}
afterEach(() => {
  blueprintEntry.status = REAL_BLUEPRINT_STATUS
})

const ENV_KEYS = [
  'CHECKOUT_RELEASE',
  'POLAR_ACCESS_TOKEN',
  'POLAR_SERVER',
  'POLAR_SUCCESS_URL',
  'POLAR_PRODUCT_ID_BLUEPRINT',
]

const saved = {}
for (const key of ENV_KEYS) saved[key] = process.env[key]

beforeEach(() => {
  for (const key of ENV_KEYS) delete process.env[key]
})

after(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key]
    else process.env[key] = saved[key]
  }
})

async function listProducts() {
  await rpc('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'availability-test', version: '1.0.0' },
  }, 1)
  const reply = await rpc('tools/call', { name: 'list_products', arguments: {} }, 2)
  return JSON.parse(reply.result.content[0].text).products
}

function configureBlueprint() {
  process.env.POLAR_ACCESS_TOKEN = 'polar_test_token'
  process.env.POLAR_PRODUCT_ID_BLUEPRINT = 'prod_test_blueprint'
  process.env.POLAR_SUCCESS_URL = 'https://www.agenticincome.ai/checkout/success'
}

test('configured Polar credentials without CHECKOUT_RELEASE report purchasable: false', async () => {
  configureBlueprint()
  const products = await listProducts()
  const blueprint = products.find((product) => product.id === 'blueprint')
  const starter = products.find((product) => product.id === 'starter-kit')
  assert.equal(blueprint.status, 'Checkout unavailable')
  assert.match(blueprint.catalogStatus, /checkout closed$/)
  assert.doesNotMatch(blueprint.catalogStatus, /^for sale/i)
  assert.equal(starter.purchasable, false)
  assert.match(starter.status, /^free/i)
  assert.equal(blueprint.purchasable, false, 'credentials alone must never open checkout')
})

test('a matching CHECKOUT_RELEASE does not open the Blueprint while the catalog keeps checkout closed', async () => {
  configureBlueprint()
  process.env.POLAR_SERVER = 'production'
  process.env.CHECKOUT_RELEASE = 'live'
  const blueprint = (await listProducts()).find((product) => product.id === 'blueprint')
  assert.equal(blueprint.purchasable, false)
  assert.equal(blueprint.status, 'Checkout unavailable')
  assert.equal(blueprint.catalogStatus, REAL_BLUEPRINT_STATUS)
  assert.doesNotMatch(JSON.stringify(blueprint), /polar\.sh|checkout_id/i, 'no checkout URL is exposed')
})

test('release switch mechanics: a simulated for-sale status plus a matching release opens purchasable', async () => {
  simulateBlueprintForSale()
  configureBlueprint()
  process.env.POLAR_SERVER = 'production'
  process.env.CHECKOUT_RELEASE = 'live'
  const blueprint = (await listProducts()).find((product) => product.id === 'blueprint')
  assert.equal(blueprint.purchasable, true)
  assert.equal(blueprint.status, blueprint.catalogStatus)
  assert.match(blueprint.status, /^for sale/i)
})
