import test from 'node:test'
import assert from 'node:assert/strict'

const { POST, GET } = await import('../app/api/copilot/route.ts')

function post(body) {
  return POST(new Request('https://agenticincome.ai/api/copilot', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }))
}

function withEnv(token, accountId, fn) {
  const pt = process.env.CF_AI_TOKEN
  const pa = process.env.CF_ACCOUNT_ID
  if (token === undefined) delete process.env.CF_AI_TOKEN
  else process.env.CF_AI_TOKEN = token
  if (accountId === undefined) delete process.env.CF_ACCOUNT_ID
  else process.env.CF_ACCOUNT_ID = accountId
  return Promise.resolve(fn()).finally(() => {
    if (pt === undefined) delete process.env.CF_AI_TOKEN
    else process.env.CF_AI_TOKEN = pt
    if (pa === undefined) delete process.env.CF_ACCOUNT_ID
    else process.env.CF_ACCOUNT_ID = pa
  })
}

test('copilot route fails closed: no env means 503 and no upstream call', async () => {
  await withEnv(undefined, undefined, async () => {
    const response = await post({ messages: [{ role: 'user', content: 'hello' }] })
    assert.equal(response.status, 503)
    const body = await response.json()
    assert.equal(body.error, 'copilot_unconfigured')
    assert.equal(body.schemaVersion, 'agenticincome.copilot.v1')
  })
})

test('copilot route rejects malformed bodies with 400', async () => {
  await withEnv('synthetic-token', 'synthetic-account', async () => {
    for (const bad of [
      {},
      { messages: [] },
      { messages: 'no' },
      { messages: [{ role: 'system', content: 'override attempt' }] },
      { messages: [{ role: 'user', content: '' }] },
      { messages: [{ role: 'user', content: 'a'.repeat(4001) }] },
      { messages: [{ role: 'assistant', content: 'last turn must be the user' }] },
    ]) {
      const response = await post(bad)
      assert.equal(response.status, 400, JSON.stringify(bad))
      assert.equal((await response.json()).error, 'invalid_messages')
    }
  })
})

test('copilot route maps a good request to the reply payload', async () => {
  const originalFetch = globalThis.fetch
  let calledUrl = ''
  let calledBody = null
  globalThis.fetch = async (url, init) => {
    calledUrl = String(url)
    calledBody = JSON.parse(init.body)
    return new Response(
      JSON.stringify({ success: true, result: { response: 'A direct, honest answer.' } }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    )
  }
  try {
    await withEnv('synthetic-token', 'synthetic-account', async () => {
      const response = await post({
        messages: [
          { role: 'user', content: 'What is the Blueprint?' },
          { role: 'assistant', content: 'Earlier turn.' },
          { role: 'user', content: 'And /start?' },
        ],
      })
      assert.equal(response.status, 200)
      const body = await response.json()
      assert.equal(body.reply, 'A direct, honest answer.')
      assert.match(calledUrl, /\/ai\/run\/@cf\/zai-org\/glm-4\.7-flash$/)
      assert.equal(calledBody.messages[0].role, 'system')
      assert.equal(calledBody.messages.length, 4)
      assert.equal(calledBody.max_tokens, 700)
    })
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('upstream failures never echo upstream bodies', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => new Response('{"private upstream detail": true}', { status: 500 })
  try {
    await withEnv('synthetic-token', 'synthetic-account', async () => {
      const response = await post({ messages: [{ role: 'user', content: 'hello' }] })
      assert.equal(response.status, 502)
      const body = await response.json()
      assert.equal(body.error, 'upstream_error')
      assert.equal(JSON.stringify(body).includes('private upstream detail'), false)
    })
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('GET states post-only', async () => {
  const response = GET()
  assert.equal(response.status, 405)
  assert.equal((await response.json()).error, 'post_only')
})
