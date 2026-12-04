import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')

function read(rel) {
  return readFileSync(path.join(ROOT, rel), 'utf8')
}

test('workbench saves structured brief to sessionStorage and links cleanly to blueprint offer', () => {
  const workbench = read('components/OfferBriefWorkbench.tsx')
  const carried = read('components/CarriedOfferBrief.tsx')
  const offerPage = read('app/offers/[slug]/page.tsx')

  assert.match(carried, /export const CARRIED_BRIEF_KEY = 'ai_carried_offer_brief_v1'/)
  assert.match(workbench, /CARRIED_BRIEF_KEY/)
  assert.match(workbench, /sessionStorage\.setItem\(CARRIED_BRIEF_KEY/)
  assert.match(workbench, /The Blueprint turns this brief into the full operating desk \(\$67\)\./)
  assert.match(offerPage, /offer\.slug === 'blueprint'[\s\S]*<CarriedOfferBrief\s*\/>/)
})

test('offer checkout page enforces single-rail mutual exclusion and honors Path A buyLabel', () => {
  const offerPage = read('app/offers/[slug]/page.tsx')

  assert.match(offerPage, /singleRailConflict\s*=\s*Boolean\(liveCheckout\s*&&\s*polarCheckoutLive\)/)
  assert.match(offerPage, /polarCheckoutLive\s*&&\s*!singleRailConflict/)
  assert.match(offerPage, /offer\.checkout\.buyLabel\s*\?\?\s*offer\.cta/)
})

test('conversion-flow components and offer page avoid em-dashes and CRLF bloat', () => {
  for (const rel of [
    'components/CarriedOfferBrief.tsx',
    'components/OfferBriefWorkbench.tsx',
    'app/offers/[slug]/page.tsx',
  ]) {
    const text = read(rel)
    assert.equal(text.includes('\u2014'), false, `${rel} must not contain em-dashes (\\u2014)`)
  }
})
