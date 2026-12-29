import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
test('homepage points to the free personalized plan and real Blueprint inventory', () => {
 const home = read('app/page.tsx')
 assert.match(home, /href="\/streams" className="cta">Build my free plan/)
 assert.match(home, /PACK_MANIFESTS\.blueprint\.files\.map/)
 assert.match(home, /href="\/offers\/blueprint"/)
})
test('Blueprint remains closed in catalog and delivery is not proof of purchase', () => {
 const bp = JSON.parse(read('products/catalog.json')).products.find(p => p.id === 'blueprint')
 assert.equal(bp.price_cents, 6700)
 assert.match(bp.status, /checkout closed/)
 assert.doesNotMatch(bp.status, /^for sale/i)
 const delivery = read('app/delivery/blueprint/page.tsx')
 assert.match(delivery, /not proof of purchase/)
 assert.doesNotMatch(delivery, /EmailCapture|\.zip/)
 assert.match(read('app/offers/blueprint/page.tsx'), /!conflict && Boolean/)
})
