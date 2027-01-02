import assert from 'node:assert/strict'
import { after, beforeEach, test } from 'node:test'
import { rpc } from './support/mcp-rpc.mjs'

const ENV_KEYS = [
  'CHECKOUT_RELEASE',
  'POLAR_ACCESS_TOKEN',
  'POLAR_SERVER',
  'POLAR_SUCCESS_URL',
  'POLAR_PRODUCT_ID_BLUEPRINT',
  'AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL',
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
  assert.match(blueprint.catalogStatus, /^for sale/i)
  assert.equal(starter.purchasable, false)
  assert.match(starter.status, /^free/i)
  assert.equal(blueprint.purchasable, false, 'credentials alone must never open checkout')
})

test('the Blueprint reads as purchasable only with a release and its Whop link', async () => {
  configureBlueprint()
  process.env.POLAR_SERVER = 'production'
  process.env.CHECKOUT_RELEASE = 'live'
  const blueprint = async () => (await listProducts()).find((product) => product.id === 'blueprint')
  assert.equal((await blueprint()).purchasable, false, 'Polar settings do not sell a Whop product')
  process.env.AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL = 'https://whop.com/checkout/plan_test'
  const open = await blueprint()
  assert.equal(open.purchasable, true)
  assert.equal(open.price, '€65')
  assert.equal(open.status, open.catalogStatus)
  assert.match(open.status, /^for sale/i)
})
