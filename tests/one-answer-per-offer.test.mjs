import './support/alias.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import catalog from '../products/catalog.json' with { type: 'json' }
import { getOffer } from '../lib/offers.ts'

const delivery = readFileSync(new URL('../app/delivery/[slug]/page.tsx', import.meta.url), 'utf8')
const waitlist = readFileSync(new URL('../components/HomeWaitlist.tsx', import.meta.url), 'utf8')
const offerPage = readFileSync(new URL('../app/offers/[slug]/page.tsx', import.meta.url), 'utf8')

test('generic delivery pages state that checkout is closed and do not invite a waitlist', () => {
  assert.match(delivery, /Checkout is not open for this product yet, so nothing has been sold\./)
  assert.doesNotMatch(delivery, /EmailCapture/)
  assert.doesNotMatch(delivery, /waitlist/i)
  assert.doesNotMatch(delivery, /Join the \$\{offer\.shortTitle\}/)
})

test('HomeWaitlist seeds the ResizeObserver baseline from the mounted height', () => {
  assert.match(waitlist, /let last = el\.offsetHeight/)
  assert.doesNotMatch(waitlist, /let last = 0/)
  assert.match(waitlist, /if \(height === last\) return/)
  assert.match(waitlist, /observer\.observe\(el\)/)
  assert.match(waitlist, /ScrollTrigger\.refresh\(\)/)
  // The block mounts only after the list is confirmed open, so the effect
  // depends on that transition and still refreshes pins once on mount.
  assert.match(waitlist, /\}, \[open\]\)/)
  assert.match(waitlist, /if \(!open\) return null/)
})

test('Agent Team Pro deliveryPath is the catalog desk, and #request-access still exists on the offer page', () => {
  const offer = getOffer('agent-team-pro')
  const product = catalog.products.find((entry) => entry.id === 'agent-team-pro')
  assert.ok(offer)
  assert.ok(product)
  assert.equal(offer.checkoutOutcome, 'Payload is currently in assembly and checkout is disabled. Nothing can be bought or reserved until v1.0 is complete.')
  assert.equal(product.delivery.path, '/delivery/agent-team-pro')
  assert.equal(offer.deliveryPath, product.delivery.path)
  assert.doesNotMatch(offer.deliveryPath, /#request-access/)
  assert.match(offerPage, /id="request-access"/)
  const previewFallback = offerPage.split('{previewOnly ? (')[2].split(') : (')[0]
  assert.match(previewFallback, /Purchases are closed/)
  assert.match(previewFallback, /href="\/delivery\/starter-kit"/)
  assert.doesNotMatch(previewFallback, /EmailCapture|waitlist/i)
})

test('the home page speaks of free kits in the plural while more than one is free', () => {
  const home = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')
  assert.ok(catalog.products.filter((product) => product.price_cents === 0).length > 1)
  assert.match(home, /The free kits are ready to download\./)
  assert.doesNotMatch(home, /The starter kit is free to download/)
})
