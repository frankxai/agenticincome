import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { inflateRawSync } from 'node:zlib'
import { getOffer } from '../lib/offers.ts'
import { PACK_MANIFESTS } from '../lib/pack-manifests.ts'

const { kits } = JSON.parse(readFileSync('products/free-kits.json', 'utf8'))
const catalog = JSON.parse(readFileSync('products/catalog.json', 'utf8')).products

/** Reads name and content from each local file header. Enough for archives built by scripts/build-free-kits.mjs. */
function unzip(buffer) {
  const files = new Map()
  let at = 0
  while (buffer.readUInt32LE(at) === 0x04034b50) {
    const [method, size] = [buffer.readUInt16LE(at + 8), buffer.readUInt32LE(at + 18)]
    const [nameSize, extra] = [buffer.readUInt16LE(at + 26), buffer.readUInt16LE(at + 28)]
    const name = buffer.toString('utf8', at + 30, at + 30 + nameSize)
    const start = at + 30 + nameSize + extra
    const data = buffer.subarray(start, start + size)
    files.set(name, method === 8 ? inflateRawSync(data) : data)
    at = start + size
  }
  return files
}

for (const kit of kits) {
  test(`${kit.slug}: the download holds exactly the listed files`, () => {
    const bytes = readFileSync(`public${kit.download}`)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), kit.sha256)
    const files = unzip(bytes)
    assert.deepEqual([...files.keys()], kit.files.map((file) => `${kit.slug}/${file}`))
    for (const file of kit.files) assert.ok(files.get(`${kit.slug}/${file}`).equals(readFileSync(`products/${kit.slug}/kit/${file}`)), file)
    assert.ok(kit.files.includes('LICENSE') && kit.files.includes('START-HERE.md'))
  })

  test(`${kit.slug}: free in the catalog, on its page and in its listing`, () => {
    const offer = getOffer(kit.slug)
    assert.equal(catalog.find(({ id }) => id === kit.slug).price_cents, 0)
    assert.equal(offer.price, 'Free')
    assert.equal(offer.deliveryPath, kit.download)
    for (const { path } of PACK_MANIFESTS[kit.slug].files) assert.ok(kit.files.includes(path), `${path} is listed and not in the zip`)
    // Every file the offer names by path must be in the download.
    for (const [path] of JSON.stringify(offer.deliverables).matchAll(/[\w-]+(?:\/[\w-]+)*\.(?:md|mjs|py|yml)/g)) assert.ok(kit.files.includes(path), `${path} is promised and missing`)
    assert.doesNotMatch(readFileSync(`products/${kit.slug}/kit/START-HERE.md`, 'utf8') + JSON.stringify(offer), /\$\d+ (one-time|once)|polar/i)
  })
}
