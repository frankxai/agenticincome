/**
 * MCP server card + the act surface (AR-ACT-10 / AR-ACT-03 / AR-ACT-04).
 *
 * The estate's real gap: 26 of 27 public surfaces can be read by an agent but
 * none of them can be *used* by one. This renders the card that declares what a
 * product can do, so a site ships an honest act surface before it ships a
 * marketing claim about having one.
 */

export const SERVER_CARD_PATH = '/.well-known/mcp/server-card.json'

const NO_ARGS = { type: 'object', additionalProperties: false, properties: {} }

const TOOL_INPUT_SCHEMAS = {
  draft_offer_experiment: {
    type: 'object',
    additionalProperties: false,
    required: ['sourceTitle', 'sourceDate', 'excerpt', 'buyer', 'offer', 'currency', 'unitPrice', 'unitCost', 'experiment', 'successCriterion'],
    properties: {
      sourceTitle: { type: 'string', minLength: 1, maxLength: 160 },
      sourceUrl: { type: 'string', maxLength: 2048, pattern: '^https://' },
      sourceDate: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
      excerpt: { type: 'string', minLength: 1, maxLength: 2400 },
      buyer: { type: 'string', minLength: 1, maxLength: 360 },
      offer: { type: 'string', minLength: 1, maxLength: 800 },
      currency: { type: 'string', enum: ['EUR', 'USD', 'GBP'] },
      unitPrice: { type: 'number', minimum: 0, maximum: 1000000 },
      unitCost: { type: 'number', minimum: 0, maximum: 1000000 },
      experiment: { type: 'string', minLength: 1, maxLength: 800 },
      successCriterion: { type: 'string', minLength: 1, maxLength: 480 },
    },
  },
  list_income_models: NO_ARGS,
  get_income_model: { type: 'object', additionalProperties: false, required: ['id'], properties: { id: { type: 'string', enum: ['services', 'products', 'systems'] } } },
  search_partner_programs: { type: 'object', additionalProperties: false, properties: { category: { type: 'string' }, recurringOnly: { type: 'boolean' } } },
  get_partner_program: { type: 'object', additionalProperties: false, required: ['slug'], properties: { slug: { type: 'string' } } },
  list_products: NO_ARGS,
  fit_check: { type: 'object', additionalProperties: false, required: ['hoursPerWeek', 'upfrontBudgetUsd', 'hasAudience', 'canCode'], properties: { hoursPerWeek: { type: 'number', minimum: 0, maximum: 168 }, upfrontBudgetUsd: { type: 'number', minimum: 0 }, hasAudience: { type: 'boolean' }, canCode: { type: 'boolean' } } },
  get_playbook: { type: 'object', additionalProperties: false, required: ['slug'], properties: { slug: { type: 'string' } } },
  describe_income_graph_schema: NO_ARGS,
  get_reference_income_graph: NO_ARGS,
  review_income_graph: { type: 'object', additionalProperties: false, required: ['graph', 'today'], properties: { graph: { type: 'object' }, today: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' } } },
  draft_income_graph: { type: 'object', additionalProperties: false, required: ['thesis', 'today'], properties: { thesis: { type: 'string', minLength: 12 }, today: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' }, principal: { type: 'string' } } },
  draft_income_system_manifest: { type: 'object', additionalProperties: false, required: ['graph'], properties: { graph: { type: 'object' } } },
  export_income_system_tasks: { type: 'object', additionalProperties: false, required: ['graph'], properties: { graph: { type: 'object' } } },
  search_digital_economies: { type: 'object', additionalProperties: false, properties: { sector: { type: 'string' }, query: { type: 'string' }, confirmedOnly: { type: 'boolean' } } },
  list_supply_costs: { type: 'object', additionalProperties: false, properties: { category: { type: 'string' }, confirmedOnly: { type: 'boolean' } } },
  calculate_unit_margin: { type: 'object', additionalProperties: false, required: ['priceUsd'], properties: { priceUsd: { type: 'number', exclusiveMinimum: 0 }, costLines: { type: 'array', items: { type: 'object', required: ['supplyId', 'quantity'], properties: { supplyId: { type: 'string' }, quantity: { type: 'number', exclusiveMinimum: 0 } } } }, feeSupplyIds: { type: 'array', items: { type: 'string' } }, takeRateFrom: { type: 'string' } } },
}

export function renderServerCard(m) {
  const a = m.agent || {}
  if (!a.actions?.length) return null
  const declared = new Map()
  for (const action of a.actions) {
    const name = action.trim().split(/\s+/)[0]
    if (!Object.hasOwn(TOOL_INPUT_SCHEMAS, name)) {
      throw new Error(`MCP server card: no input schema declared for tool "${name}"`)
    }
    declared.set(name, action)
  }
  const tools = Object.entries(TOOL_INPUT_SCHEMAS)
    .filter(([name]) => declared.has(name))
    .map(([name, inputSchema]) => {
      const action = declared.get(name)
      const description = action.slice(name.length).replace(/^\s*[—-]\s*/, '').trim()
      return { name, description: description || `${name} on ${m.name}`, inputSchema }
    })
  return {
    schemaVersion: '2025-06-18',
    protocolVersion: '2025-06-18',
    serverInfo: {
      name: m.id,
      title: m.name,
      version: '1.0.0',
      description: m.oneLiner,
    },
    transport: { type: 'streamable-http', url: a.mcp || `${m.canonical}/mcp` },
    authentication: {
      type: a.auth || 'none',
      ...(a.auth === 'oauth'
        ? {
            protectedResourceMetadata: `${m.canonical}/.well-known/oauth-protected-resource`,
            pkce: 'S256',
          }
        : {}),
    },
    tools,
    documentation: `${m.canonical}/llms.txt`,
  }
}

/** The three-line honesty check: is the declared act surface real? */
export function actSurfaceAudit(m) {
  const a = m.agent || {}
  const out = { declared: false, kind: null, problems: [] }
  if (a.mcp) {
    out.declared = true
    out.kind = 'mcp'
    if (!a.actions?.length) out.problems.push('MCP endpoint declared with no tools — an empty surface does not meet AR-ACT-10')
  } else if (a.cli) {
    out.declared = true
    out.kind = 'cli'
  } else if (a.openapi) {
    out.declared = true
    out.kind = 'openapi'
    out.problems.push('OpenAPI alone is read-only acting; pair it with an MCP server or CLI for AR-ACT-10')
  }
  if (out.declared && (!a.auth || a.auth === 'unsupported')) {
    out.problems.push('Agent auth is undeclared — state none, byok, or oauth')
  }
  return out
}
