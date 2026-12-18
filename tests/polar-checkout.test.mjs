import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import './support/alias.mjs'

import {
  checkoutReadiness,
  hasCheckoutRailConflict,
  isCheckoutLive,
} from '../lib/polar.ts'
import { isWhopCheckoutLive, whopPathReady } from '../lib/whop.ts'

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

function withEnv(vars, fn) {
  const prev = {}
  for (const key of Object.keys(vars)) {
    prev[key] = process.env[key]
    if (vars[key] === undefined) delete process.env[key]
    else process.env[key] = vars[key]
  }
  try {
    return fn()
  } finally {
    for (const key of Object.keys(vars)) {
      if (prev[key] === undefined) delete process.env[key]
      else process.env[key] = prev[key]
    }
  }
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

test('single-rail mutual exclusion fails closed when Polar and Whop Path A are both configured', () => {
  withEnv(
    {
      POLAR_ACCESS_TOKEN: 'polar_oat_test',
      POLAR_PRODUCT_ID_BLUEPRINT: 'prod_polar_test',
      POLAR_SUCCESS_URL: 'https://agenticincome.ai',
      POLAR_SERVER: undefined,
      CHECKOUT_RELEASE: 'live',
      AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL: 'https://whop.com/checkout/plan_test',
    },
    () => {
      assert.equal(hasCheckoutRailConflict('blueprint'), true)
      assert.equal(isCheckoutLive('blueprint'), false)
      assert.equal(isWhopCheckoutLive('blueprint'), false)
      assert.equal(checkoutReadiness('blueprint').state, 'checkout_rail_conflict')
    },
  )
})

test('Whop Path A is ready only when CHECKOUT_RELEASE=live and Polar is unconfigured', () => {
  withEnv(
    {
      POLAR_ACCESS_TOKEN: undefined,
      POLAR_PRODUCT_ID_BLUEPRINT: undefined,
      POLAR_SUCCESS_URL: undefined,
      POLAR_SERVER: undefined,
      CHECKOUT_RELEASE: undefined,
      AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL: 'https://whop.com/checkout/plan_test',
    },
    () => {
      assert.equal(whopPathReady('blueprint').ready, false)
      assert.equal(isWhopCheckoutLive('blueprint'), false)
    },
  )

  withEnv(
    {
      POLAR_ACCESS_TOKEN: undefined,
      POLAR_PRODUCT_ID_BLUEPRINT: undefined,
      POLAR_SUCCESS_URL: undefined,
      POLAR_SERVER: undefined,
      CHECKOUT_RELEASE: 'live',
      AGENTIC_INCOME_BLUEPRINT_CHECKOUT_URL: 'https://whop.com/checkout/plan_test',
    },
    () => {
      assert.equal(hasCheckoutRailConflict('blueprint'), false)
      assert.equal(whopPathReady('blueprint').ready, true)
      assert.equal(isWhopCheckoutLive('blueprint'), true)
      assert.equal(isCheckoutLive('blueprint'), false)
    },
  )
})
