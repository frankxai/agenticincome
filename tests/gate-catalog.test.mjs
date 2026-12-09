import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { GET, isPublishedFreeGate } from '../app/api/gates/route.ts'
import catalog from '../products/catalog.json' with { type: 'json' }
import discovery from '../public/.well-known/agent.json' with { type: 'json' }
import gateCatalogSchema from '../public/schemas/gate-catalog-v1.json' with { type: 'json' }

function resolveRef(rootSchema, ref) {
  if (!ref.startsWith('#/')) throw new Error(`Unsupported $ref: ${ref}`)
  return ref
    .slice(2)
    .split('/')
    .reduce((acc, part) => acc?.[part], rootSchema)
}

function matchesType(expected, value) {
  if (Array.isArray(expected)) return expected.some((item) => matchesType(item, value))
  if (expected === 'null') return value === null
  if (expected === 'array') return Array.isArray(value)
  if (expected === 'integer') return Number.isInteger(value)
  if (expected === 'object') return typeof value === 'object' && value !== null && !Array.isArray(value)
  return typeof value === expected
}

/** Recursive JSON Schema Draft 2020-12 validator scoped to gate-catalog-v1.json keywords. */
function validateSchema(schema, value, rootSchema = gateCatalogSchema, path = '$') {
  const errors = []
  if (schema.$ref) {
    return validateSchema(resolveRef(rootSchema, schema.$ref), value, rootSchema, path)
  }
  if (schema.type && !matchesType(schema.type, value)) {
    errors.push(`${path}: expected type ${JSON.stringify(schema.type)}, got ${value === null ? 'null' : typeof value}`)
    return errors
  }
  if ('const' in schema && value !== schema.const) {
    errors.push(`${path}: expected const ${JSON.stringify(schema.const)}, got ${JSON.stringify(value)}`)
  }
  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push(`${path}: string shorter than minLength ${schema.minLength}`)
    }
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) {
      errors.push(`${path}: string ${JSON.stringify(value)} failed pattern ${schema.pattern}`)
    }
    if (schema.format === 'uri') {
      try {
        new URL(value)
      } catch {
        errors.push(`${path}: invalid URI ${JSON.stringify(value)}`)
      }
    }
  }
  if (typeof value === 'number' && schema.minimum !== undefined && value < schema.minimum) {
    errors.push(`${path}: ${value} is below minimum ${schema.minimum}`)
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) {
      errors.push(`${path}: array has ${value.length} items, expected >= ${schema.minItems}`)
    }
    if (schema.uniqueItems) {
      const seen = new Set(value.map((item) => JSON.stringify(item)))
      if (seen.size !== value.length) errors.push(`${path}: array items must be unique`)
    }
    if (schema.items) {
      value.forEach((item, index) => {
        errors.push(...validateSchema(schema.items, item, rootSchema, `${path}[${index}]`))
      })
    }
  }
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    if (schema.required) {
      for (const reqKey of schema.required) {
        if (!Object.prototype.hasOwnProperty.call(value, reqKey)) {
          errors.push(`${path}: missing required property "${reqKey}"`)
        }
      }
    }
    if (schema.properties) {
      for (const [key, propSchema] of Object.entries(schema.properties)) {
        if (Object.prototype.hasOwnProperty.call(value, key)) {
          errors.push(...validateSchema(propSchema, value[key], rootSchema, `${path}.${key}`))
        }
      }
    }
    if (schema.additionalProperties === false && schema.properties) {
      for (const key of Object.keys(value)) {
        if (!Object.prototype.hasOwnProperty.call(schema.properties, key)) {
          errors.push(`${path}: unexpected additional property "${key}"`)
        }
      }
    }
    if (schema.if && schema.then) {
      const conditionErrors = validateSchema(schema.if, value, rootSchema, `${path}.<if>`)
      if (conditionErrors.length === 0) {
        errors.push(...validateSchema(schema.then, value, rootSchema, path))
      }
    }
  }
  return errors
}

test('existing discovery leads to one free experience with valid schema, CORS Link exposure, and checkable artifact', async () => {
  const endpoint = new URL(discovery.discovery.gateCatalog)
  assert.equal(endpoint.pathname, '/api/gates')
  const response = await GET()
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('access-control-allow-origin'), '*')
  const exposeHeaders = (response.headers.get('access-control-expose-headers') || '')
    .split(',')
    .map((header) => header.trim().toLowerCase())
  assert.ok(exposeHeaders.includes('link'), 'Link header must be exposed via Access-Control-Expose-Headers')
  assert.equal(
    response.headers.get('link'),
    `<${endpoint.origin}/schemas/gate-catalog-v1.json>; rel="describedby"; type="application/schema+json"`,
  )

  const payload = await response.json()
  assert.deepEqual(validateSchema(gateCatalogSchema, payload), [])

  const { protocolVersion, gates } = payload
  assert.equal(protocolVersion, '1.0.0')
  assert.equal(gates.length, 1)
  const [gate] = gates
  assert.equal(gate.id, 'agenticincome.starter-kit')
  assert.equal(gate.productRef, 'starter-kit')
  const source = catalog.products.find((product) => product.id === gate.productRef)
  assert.equal(gate.interaction.url, new URL(source.delivery.path, endpoint).href)
  assert.equal(gate.entitlement.scope, source.license)
  assert.deepEqual(gate.cost, { currency: 'USD', customerMinorUnits: 0, operatorMinorUnits: null })
  assert.equal(gate.nextExperience.url, new URL('/offers/blueprint', endpoint).href)
  assert.equal(gate.completion.event, 'artifact.verified')

  // Verify the entire on-site customer journey targets exist in the app tree.
  assert.equal(existsSync(new URL('../app/delivery/starter-kit/page.tsx', import.meta.url)), true)
  assert.equal(existsSync(new URL('../app/offers/[slug]/page.tsx', import.meta.url)), true)
  assert.ok(catalog.products.some((product) => product.id === 'blueprint'))

  const file = gate.completion.artifact
  assert.equal(file.digestAlgorithm, 'sha256')
  const fileUrl = new URL(file.url)
  assert.equal(fileUrl.origin, endpoint.origin)
  assert.equal(fileUrl.pathname, '/downloads/agentic-income-starter-kit.md')
  const bytes = await readFile(new URL('../public' + fileUrl.pathname, import.meta.url))
  assert.equal(bytes.length, file.bytes)
  assert.equal(createHash('sha256').update(bytes).digest('hex'), file.sha256)
  assert.match(bytes.toString('utf8'), /First Loop Checklist/)
})

test('changing the canonical price closes free discovery without publishing a paid entry', async () => {
  const product = catalog.products.find((p) => p.id === 'starter-kit')
  const prior = product.price_cents
  try {
    product.price_cents = 1
    const payload = await (await GET()).json()
    assert.deepEqual(validateSchema(gateCatalogSchema, payload), [])
    assert.deepEqual(payload.gates, [])
  } finally {
    product.price_cents = prior
  }
})

test('withdrawn, retired, archived, and draft statuses never expose starter-kit even when prefixed with free', async () => {
  const product = catalog.products.find((p) => p.id === 'starter-kit')
  const prior = product.status
  try {
    for (const badStatus of [
      'free — withdrawn',
      'free — retired',
      'free — archived',
      'free — draft',
      'free — coming soon',
    ]) {
      product.status = badStatus
      assert.equal(isPublishedFreeGate(product), false, `expected rejection for status: ${badStatus}`)
      const payload = await (await GET()).json()
      assert.deepEqual(validateSchema(gateCatalogSchema, payload), [])
      assert.deepEqual(payload.gates, [])
    }
  } finally {
    product.status = prior
  }
})

test('schema rejects artifact.verified without artifact evidence, zero-byte files, and malformed hashes', async () => {
  const validPayload = await (await GET()).json()

  const missingArtifact = structuredClone(validPayload)
  delete missingArtifact.gates[0].completion.artifact
  assert.ok(validateSchema(gateCatalogSchema, missingArtifact).length > 0)

  const zeroBytes = structuredClone(validPayload)
  zeroBytes.gates[0].completion.artifact.bytes = 0
  assert.ok(validateSchema(gateCatalogSchema, zeroBytes).length > 0)

  const badHash = structuredClone(validPayload)
  badHash.gates[0].completion.artifact.sha256 = 'not-a-valid-sha256'
  assert.ok(validateSchema(gateCatalogSchema, badHash).length > 0)

  const wrongAlgorithm = structuredClone(validPayload)
  wrongAlgorithm.gates[0].completion.artifact.digestAlgorithm = 'md5'
  assert.ok(validateSchema(gateCatalogSchema, wrongAlgorithm).length > 0)
})


test('the advertised schema and download are readable from another origin', async () => {
  const config = await readFile(new URL('../next.config.mjs', import.meta.url), 'utf8')
  const response = await GET()
  const link = response.headers.get('link') ?? ''
  const describedBy = /<([^>]+)>;\s*rel="describedby"/.exec(link)
  assert.ok(describedBy, 'the catalog advertises a describedby schema')
  const schemaPath = new URL(describedBy[1]).pathname
  const downloadPath = '/downloads/agentic-income-starter-kit.md'

  // Both targets are static files, which get no CORS of their own. Without this grant a
  // browser on another origin can read the catalog and its Link header and then cannot read
  // either resource it is told to verify — so artifact.verified is unreachable for that client.
  for (const path of [schemaPath, downloadPath]) {
    const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const pattern = new RegExp("source: '" + escaped + "',\\s*headers: \\[\\{ key: 'Access-Control-Allow-Origin'")
    assert.match(config, pattern, 'next.config.mjs must grant Access-Control-Allow-Origin for ' + path)
  }

  // The catalog itself already allows cross-origin reads and exposes the Link header.
  assert.equal(response.headers.get('access-control-allow-origin'), '*')
  assert.match(response.headers.get('access-control-expose-headers') ?? '', /link/i)
})
