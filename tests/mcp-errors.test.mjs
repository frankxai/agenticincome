import assert from 'node:assert/strict'
import test from 'node:test'
import { rpc } from './support/mcp-rpc.mjs'

const call = async (name, args) => (await rpc('tools/call', { name, arguments: args }, 1)).result
const body = (result) => JSON.parse(result.content[0].text)

test('every tool is listed with a title and read-only annotations', async () => {
  const tools = (await rpc('tools/list', {}, 1)).result.tools
  assert.equal(tools.length, 17)
  for (const tool of tools) {
    assert.ok(tool.title, `${tool.name} has no title`)
    assert.deepEqual(
      tool.annotations,
      { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      `${tool.name} annotations`,
    )
  }
})

test('an unknown partner program slug is an error that keeps its message', async () => {
  const unknown = await call('get_partner_program', { slug: 'no-such-program' })
  assert.equal(unknown.isError, true)
  assert.equal(body(unknown).error, 'Unknown program slug: no-such-program')
  const known = await call('get_partner_program', { slug: 'elevenlabs' })
  assert.notEqual(known.isError, true)
  assert.equal(body(known).slug, 'elevenlabs')
})

test('an unknown playbook slug is an error that still lists the available slugs', async () => {
  const unknown = await call('get_playbook', { slug: 'no-such-playbook' })
  assert.equal(unknown.isError, true)
  assert.ok(body(unknown).available.includes('starter-kit'))
  const known = await call('get_playbook', { slug: 'starter-kit' })
  assert.notEqual(known.isError, true)
  assert.equal(body(known).format, 'markdown')
})

test('a refused unit margin is an error that keeps the refusal reasons', async () => {
  const refused = await call('calculate_unit_margin', { priceUsd: 49, costLines: [{ supplyId: 'no-such-row', quantity: 1 }] })
  assert.equal(refused.isError, true)
  assert.equal(body(refused).ok, false)
  assert.deepEqual(body(refused).refused, ['no-such-row: no unit price'])
  const computed = await call('calculate_unit_margin', { priceUsd: 49 })
  assert.notEqual(computed.isError, true)
  assert.equal(body(computed).ok, true)
})
