import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const route = readFileSync(new URL('../app/geninvestor/route.ts', import.meta.url), 'utf8')
const { GET } = await import('data:text/javascript,' + encodeURIComponent(route))

for (const [environment, origin] of [
  ['preview', 'https://geninvestor-research-kbrrlc0hz-starlight-intelligence.vercel.app'],
  ['production', 'https://geninvestor-research.vercel.app'],
]) {
  test('GenInvestor uses a fixed ' + environment + ' destination and drops parameters', () => {
    const previous = process.env.VERCEL_ENV
    try {
      process.env.VERCEL_ENV = environment
      const request = new Request('https://www.agenticincome.ai/geninvestor?next=elsewhere')
      const result = GET(request)
      assert.equal(result.status, 307)
      assert.equal(result.headers.get('Location'), origin + '/coverage.html#top')
      assert.equal(result.headers.get('Cache-Control'), 'private, no-store')
      assert.equal(result.headers.get('Referrer-Policy'), 'no-referrer')
      assert.equal(result.body, null)
    } finally {
      if (previous === undefined) delete process.env.VERCEL_ENV
      else process.env.VERCEL_ENV = previous
    }
  })
}
