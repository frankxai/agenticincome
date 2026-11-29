import test from 'node:test'
import assert from 'node:assert/strict'

const { POST, GET } = await import('../app/api/copilot/route.ts')

function post(body, ip = '203.0.113.7') {
  return POST(new Request('https://agenticincome.ai/api/copilot', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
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
  // Shape measured live 2026-11-29 against the account:
  // { success, result: { choices: [{ message: { content } }], ... } }
  globalThis.fetch = async (url, init) => {
    calledUrl = String(url)
    calledBody = JSON.parse(init.body)
    return new Response(
      JSON.stringify({
        success: true,
        result: {
          id: 'x',
          object: 'chat.completion',
          choices: [{ message: { role: 'assistant', content: 'A direct, honest answer.' }, finish_reason: 'stop' }],
        },
      }),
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
      }, '198.51.100.2')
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

test('the legacy result.response shape still maps (AI-binding fallback)', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => new Response(
    JSON.stringify({ success: true, result: { response: 'Binding-shaped answer.' } }),
    { status: 200, headers: { 'content-type': 'application/json' } },
  )
  try {
    await withEnv('synthetic-token', 'synthetic-account', async () => {
      const response = await post({ messages: [{ role: 'user', content: 'hello' }] }, '198.51.100.7')
      assert.equal(response.status, 200)
      assert.equal((await response.json()).reply, 'Binding-shaped answer.')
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

test('rejects a JSON null root with 400, not a 500', async () => {
  await withEnv('synthetic-token', 'synthetic-account', async () => {
    const response = await POST(new Request('https://agenticincome.ai/api/copilot', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.4' },
      body: 'null',
    }))
    assert.equal(response.status, 400)
    assert.equal((await response.json()).error, 'invalid_json')
  })
})

test('admission control: the eleventh request inside the window is refused', async () => {
  // Fetch is stubbed for the whole test: the ten admitted requests must never
  // leave the process (codex round 2).
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => new Response(
    JSON.stringify({ success: true, result: { choices: [{ message: { content: 'ok' } }] } }),
    { status: 200, headers: { 'content-type': 'application/json' } },
  )
  try {
    await withEnv('synthetic-token', 'synthetic-account', async () => {
      const good = { messages: [{ role: 'user', content: 'hello' }] }
      const ip = '198.51.100.5'
      for (let i = 0; i < 10; i++) {
        const response = await post(good, ip)
        assert.ok([200, 502, 503].includes(response.status), `request ${i} admitted`)
      }
      const eleventh = await post(good, ip)
      assert.equal(eleventh.status, 429)
      assert.equal((await eleventh.json()).error, 'rate_limited')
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

test('stream flag must be a boolean', async () => {
  await withEnv('synthetic-token', 'synthetic-account', async () => {
    const response = await post({ messages: [{ role: 'user', content: 'hi' }], stream: 'yes' }, '198.51.100.8')
    assert.equal(response.status, 400)
    const body = await response.json()
    assert.equal(body.error, 'invalid_stream')
    assert.equal(body.schemaVersion, 'agenticincome.copilot.v1')
  })
})

test('streaming: delta content is forwarded, reasoning and usage are not', async () => {
  const originalFetch = globalThis.fetch
  let sentStream = null
  // SSE shape measured live 2026-11-30 against the account.
  const chunks = [
    JSON.stringify({ choices: [{ delta: { role: 'assistant', content: '' } }], usage: { neurons: 0.1 } }),
    JSON.stringify({ choices: [{ delta: { reasoning: 'hidden', reasoning_content: 'hidden', content: 'Live ' } }] }),
    JSON.stringify({ choices: [{ delta: { content: 'typed ' } }] }),
    JSON.stringify({ choices: [{ delta: { content: 'answer.' }, finish_reason: 'stop' }], usage: { neurons: 0.2 } }),
  ]
  globalThis.fetch = async (url, init) => {
    sentStream = JSON.parse(init.body).stream
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      start(controller) {
        for (const c of chunks) controller.enqueue(encoder.encode('data: ' + c + '\n\n'))
        controller.close()
      },
    })
    return new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream' } })
  }
  try {
    await withEnv('synthetic-token', 'synthetic-account', async () => {
      const response = await post({ messages: [{ role: 'user', content: 'hi' }], stream: true }, '198.51.100.9')
      assert.equal(response.status, 200)
      assert.ok((response.headers.get('content-type') ?? '').startsWith('text/plain'))
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
      assert.equal(sentStream, true)
      const text = await response.text()
      assert.equal(text, 'Live typed answer.')
      assert.equal(text.includes('hidden'), false)
      assert.equal(text.includes('neurons'), false)
    })
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('admission control: header rotation cannot bypass the global window (runs last: it exhausts the shared global bucket)', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => new Response(
    JSON.stringify({ success: true, result: { choices: [{ message: { content: 'ok' } }] } }),
    { status: 200, headers: { 'content-type': 'application/json' } },
  )
  try {
    await withEnv('synthetic-token', 'synthetic-account', async () => {
      const good = { messages: [{ role: 'user', content: 'hello' }] }
      let refusedAt = -1
      for (let i = 0; i < 125; i++) {
        const response = await post(good, `198.51.200.${i}`)
        if (response.status === 429) {
          refusedAt = i
          break
        }
        assert.ok([200, 502, 503].includes(response.status), `request ${i} admitted`)
      }
      assert.ok(refusedAt > 0, 'the global window must trip inside 125 rotated-IP requests')
    })
  } finally {
    globalThis.fetch = originalFetch
  }
})
