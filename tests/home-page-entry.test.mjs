import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const home = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8')
const opening = home.slice(home.indexOf('assembly-title'), home.indexOf('cine-object'))

test('the home page opens on the free plan and keeps the implementation offer beside it', () => {
  assert.match(opening, /href="\/streams" className="cta">Build my free plan/)
  assert.match(opening, /href="\/offers\/implementation-sprint" className="cta-secondary">Scope an implementation/)
  assert.match(opening, /href="\/workbench\/offer-brief"/)
  assert.match(opening, /does not predict earnings/)
})

test('the Blueprint file list comes from the package manifest and states the checkout state', () => {
  assert.match(home, /PACK_MANIFESTS\.blueprint\.files\.map/)
  assert.match(home, /isOnSale\(products\.find\(\(p\) => p\.id === 'blueprint'\)!\)/)
  assert.match(home, /Checkout is closed\./)
})
