import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BUNDLE_PACKS, CLAIM_CHECK, PARTNER_RECORDS, STARTER_STEPS } from '../lib/offer-samples.ts'
import { offers } from '../lib/offers.ts'
import { PACK_MANIFESTS } from '../lib/pack-manifests.ts'
import nextConfig from '../next.config.mjs'

const read = (path) => readFileSync(path, 'utf8')
const page = read('app/offers/page.tsx')

test('every offer in the catalog has a place on the page', () => {
  for (const { slug } of offers) assert.ok(page.includes(`'${slug}'`), `${slug} is missing from /offers`)
})

test('prices come from the catalog and are never typed into the page', () => {
  assert.doesNotMatch(page, /[$€]\s?\d/)
})

test('the free kit steps match the file a visitor downloads', () => {
  const kit = read('public/downloads/agentic-income-starter-kit.md')
  assert.deepEqual([...kit.matchAll(/^### (\d\d-\d\d): (.+)$/gm)].map((m) => [m[1], m[2]]), STARTER_STEPS.map((s) => [...s]))
})

test('the partner records match the published sample of the Blueprint file', () => {
  const rows = read('products/blueprint/previews/recurring-payer-catalog.sample.csv').trim().split('\n').slice(1)
  assert.equal(rows.length, PARTNER_RECORDS.length)
  PARTNER_RECORDS.forEach((record, i) => {
    for (const value of Object.values(record)) assert.ok(rows[i].includes(value), `${value} is not in the sample file`)
  })
})

test('each marked phrase in the checked page has one finding', () => {
  const marks = CLAIM_CHECK.draft.map(([, finding]) => finding).filter(Boolean)
  assert.deepEqual(marks, CLAIM_CHECK.findings.map((_, i) => i + 1))
})

test('the bundle lists the packs named in its product file', () => {
  const product = read('products/abos-pack-bundle/PRODUCT.md')
  for (const [name] of BUNDLE_PACKS) assert.ok(product.includes(`${name.toLowerCase().replaceAll(' ', '-')}-pack`), name)
})

test('addresses used by other pages still work', () => {
  for (const id of ['pack-ladder', 'fit-check']) assert.ok(page.includes(`id="${id}"`), id)
})

test('the security policy lets the Cloudflare page counter load, and only that host', async () => {
  const all = (await nextConfig.headers()).find((rule) => rule.source === '/(.*)')
  const policy = all.headers.find((header) => header.key === 'Content-Security-Policy').value
  const script = policy.split('; ').find((part) => part.startsWith('script-src'))
  assert.equal(script, "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com")
  assert.match(read('app/privacy/page.tsx'), /Cloudflare Web Analytics/)
})

test('Vibe OS is never described as MIT-licensed', () => {
  const offer = JSON.stringify(offers.find(({ slug }) => slug === 'vibe-os-pack'))
  assert.doesNotMatch(offer + JSON.stringify(PACK_MANIFESTS['vibe-os-pack']) + read('products/vibe-os-pack/PRODUCT.md') + read('public/images/products/plate-vibe-os-pack.svg'), /\bMIT\b/)
})
