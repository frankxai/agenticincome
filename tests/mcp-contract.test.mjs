import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

const routeSource = read('app/api/mcp/[transport]/route.ts')
const snapshot = JSON.parse(read('tests/fixtures/mcp-tools.snapshot.json'))

const registeredTools = [...routeSource.matchAll(/registerTool\(\s*'([a-z_]+)'/g)].map((m) => m[1])
const snapshotNames = snapshot.tools.map((tool) => tool.name)

/** Compare text the way it reaches the reader: escapes resolved, line breaks flattened. */
const normalize = (value) => value.replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\s+/g, ' ')

test('the snapshot was captured from the live endpoint, not written by hand', () => {
  assert.equal(snapshot._source, 'https://www.agenticincome.ai/api/mcp tools/list')
  assert.match(snapshot._captured, /^\d{4}-\d{2}-\d{2}$/)
  assert.equal(snapshot._count, snapshot.tools.length)
})

test('the live MCP surface is exactly 17 tools', () => {
  assert.equal(
    snapshot.tools.length,
    17,
    'the published surface is 17 tools; if that changed on purpose, recapture the snapshot with pnpm run mcp:snapshot',
  )
  assert.equal(new Set(snapshotNames).size, snapshotNames.length, 'snapshot contains a duplicate tool name')

  for (const tool of snapshot.tools) {
    assert.match(tool.name, /^[a-z][a-z0-9_]*$/, `${tool.name} is not a snake_case tool name`)
    assert.equal(typeof tool.description, 'string')
    assert.ok(tool.description.length > 20, `${tool.name} has no usable description`)
  }
})

test('the registered tools match the snapshot set exactly', () => {
  assert.equal(registeredTools.length, 17, 'expected exactly 17 registerTool calls in the MCP route')
  assert.equal(new Set(registeredTools).size, registeredTools.length, 'a tool is registered twice')

  assert.deepEqual(
    [...registeredTools].sort(),
    [...snapshotNames].sort(),
    'the tools registered in app/api/mcp/[transport]/route.ts differ from the live contract snapshot',
  )
})

test('every registered description still matches the snapshot', () => {
  const source = normalize(routeSource)
  for (const tool of snapshot.tools) {
    assert.ok(
      source.includes(normalize(tool.description)),
      `${tool.name}: the description in the route no longer matches the live contract. Recapture with pnpm run mcp:snapshot only if the change is intentional.`,
    )
  }
})
