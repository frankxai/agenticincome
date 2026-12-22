import assert from 'node:assert/strict'
import test from 'node:test'
import './support/alias.mjs'

const { GET, POST } = await import('../app/api/mcp/[transport]/route.ts')

function request(origin, { url = 'https://www.agenticincome.ai/api/mcp', host } = {}) {
  return new Request(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      ...(origin ? { origin } : {}),
      ...(host ? { host } : {}),
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
  })
}

async function status(origin, options) {
  const response = await POST(request(origin, options))
  await response.body?.cancel()
  return response.status
}

test('requests without an Origin, from this site, or from a loopback page on a loopback host are served', async () => {
  assert.equal(await status(undefined), 200)
  assert.equal(await status('https://www.agenticincome.ai'), 200)
  assert.equal(await status('https://agenticincome.ai'), 200)
  assert.equal(await status('https://preview-abc.vercel.app', { url: 'https://preview-abc.vercel.app/api/mcp' }), 200)
  assert.equal(await status('http://127.0.0.1:4310', { url: 'http://localhost:4310/api/mcp', host: '127.0.0.1:4310' }), 200)
})

test('a foreign or malformed Origin is refused with 403 before the server sees the request', async () => {
  for (const origin of ['https://origin-check.invalid', 'null', 'http://localhost:4310']) {
    const response = await POST(request(origin, { host: 'www.agenticincome.ai' }))
    assert.equal(response.status, 403, origin)
    assert.equal((await response.json()).error.message, 'Forbidden origin.')
  }
  const get = await GET(new Request('https://www.agenticincome.ai/api/mcp', { headers: { origin: 'https://origin-check.invalid' } }))
  assert.equal(get.status, 403)
})
