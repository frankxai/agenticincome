import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
import test from 'node:test'

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8')

test('the Worker closes the features that Vercel production closes', async () => {
  const config = await read('wrangler.jsonc')
  assert.match(config, /^\s*"VERCEL_ENV": "production"$/m)
  assert.doesNotMatch(config, /"(routes?|triggers|images|kv_namespaces)"\s*:/, 'domains, crons and paid bindings need their own approval')
})

test('the Worker trusts only cf-connecting-ip and adds every vercel.json header', async () => {
  const echo = 'export default { fetch: (r) => new Response(r.headers.get("x-forwarded-for"), { status: 201, headers: { "x-page": "1" } }) }'
  registerHooks({
    resolve(specifier, context, next) {
      if (specifier === 'vinext/server/fetch-handler') return { url: `data:text/javascript,${encodeURIComponent(echo)}`, shortCircuit: true }
      if (specifier === '../vercel.json') return { ...next(specifier, context), importAttributes: { type: 'json' } }
      return next(specifier, context)
    },
  })
  const { default: worker } = await import('../cloudflare/worker.ts')
  const send = (headers) => worker.fetch(new Request('https://example.com/', { headers }), {}, {})

  const answer = await send({ 'x-forwarded-for': '6.6.6.6', 'cf-connecting-ip': '203.0.113.9' })
  assert.equal(await answer.text(), '203.0.113.9')
  assert.equal(answer.status, 201)
  assert.equal(answer.headers.get('x-page'), '1')
  const { headers } = JSON.parse(await read('vercel.json'))
  assert.equal(headers.length, 1, 'cloudflare/worker.ts applies only the first vercel.json rule')
  for (const { key, value } of headers[0].headers) assert.equal(answer.headers.get(key), value)

  assert.equal(await (await send({ 'x-forwarded-for': '6.6.6.6' })).text(), '')
})
