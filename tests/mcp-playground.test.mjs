import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('the /mcp fit check claims a server response only if it requests one', () => {
  const source = read('components/McpPlayground.tsx')
  if (/\bfetch\(/.test(source)) return
  assert.doesNotMatch(source, /HTTP MCP Live|200 OK|JSON-RPC|Execut(e|ing)/i)
  assert.match(source, /Runs in your browser/)
  assert.match(source, /No request is sent/)
  assert.doesNotMatch(source, /setTimeout/, 'a local calculation has no latency to simulate')
})

test('vault/README.md does not call registered vault tools unregistered', () => {
  const route = read('app/api/mcp/[transport]/route.ts')
  const readme = read('vault/README.md')
  for (const name of ['search_digital_economies', 'list_supply_costs', 'calculate_unit_margin']) {
    assert.ok(route.includes(`'${name}'`), `${name} is registered`)
    assert.ok(readme.includes(name), `README names ${name}`)
  }
  assert.doesNotMatch(readme, /not yet registered/)
})
