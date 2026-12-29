import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { getOffer } from '../lib/offers.ts'
import { PACK_MANIFESTS } from '../lib/pack-manifests.ts'

test('the Vibe OS offer states the licence its source actually carries', async () => {
  const catalog = JSON.parse(await readFile(new URL('../products/catalog.json', import.meta.url), 'utf8'))
  const product = catalog.products.find((item) => item.id === 'vibe-os-pack')
  const plate = await readFile(new URL('../public/images/products/plate-vibe-os-pack.svg', import.meta.url), 'utf8')
  assert.match(product.license, /FSL-1\.1-ALv2/)
  for (const text of [product.description, JSON.stringify(getOffer('vibe-os-pack')), JSON.stringify(PACK_MANIFESTS['vibe-os-pack']), plate]) {
    assert.doesNotMatch(text, /\bMIT\b/)
    assert.doesNotMatch(text, /state_to_prompt|stem_mixer|tone_layer/)
  }
})
