/**
 * AI Catalog (AR-FIND-04): one manifest at /.well-known/ai-catalog.json listing
 * every agent-facing resource, typed by media type.
 *
 * Deliberately tiny and static — it is fetched at ~23% of runs, and only when
 * something points to it, so the cost of shipping it should be near zero.
 */

export const CATALOG_PATH = '/.well-known/ai-catalog.json'

export function renderAiCatalog(manifest) {
  const m = manifest
  const resources = [
    { type: 'text/html', rel: 'homepage', href: `${m.canonical}/`, title: m.name, description: m.oneLiner },
    { type: 'text/plain', rel: 'llms-txt', href: `${m.canonical}/llms.txt`, title: `${m.name} llms.txt`, description: 'Curated index of the pages an agent should read.' },
    ...(m.agent?.discoveryResources || []).map((resource) => ({ ...resource, href: abs(m, resource.href) })),
  ]
  if (m.surfaces?.docs) {
    const what = String(m.answer.what)
    const docsDescription = what.length <= 200
      ? what
      : `${what.slice(0, 199).replace(/\s+\S*$/, '').trimEnd()}…`
    resources.push({ type: 'text/html', rel: 'docs', href: abs(m, m.surfaces.docs), title: `${m.name} documentation`, description: docsDescription })
  }
  if (m.surfaces?.pricing) {
    resources.push({ type: 'text/html', rel: 'pricing', href: abs(m, m.surfaces.pricing), title: 'Pricing', description: 'Plans, limits and prices as text.' })
  }
  resources.push({ type: 'text/html', rel: 'structured-data', href: `${m.canonical}/offers`, title: 'schema.org JSON-LD', description: 'Product/Offer and FAQ nodes embedded in the offers page, alongside the site-wide Organization/WebSite JSON-LD in the root layout.' })

  const agent = m.agent || {}
  if (agent.serverCard) {
    resources.push({ type: 'application/json', rel: 'mcp-server-card', href: abs(m, agent.serverCard), title: 'MCP server card', description: 'Tools this site exposes to an agent.' })
  }
  if (agent.mcp) {
    resources.push({ type: 'application/mcp+json', rel: 'mcp', href: abs(m, agent.mcp), title: 'MCP endpoint', description: agent.mcpDescription || `Auth: ${agent.auth || 'none'}` })
  }
  if (agent.openapi) {
    resources.push({ type: 'application/vnd.oai.openapi+json', rel: 'service-desc', href: abs(m, agent.openapi), title: 'OpenAPI', description: 'Machine-readable API contract.' })
  }
  if (agent.cli) {
    resources.push({ type: 'text/plain', rel: 'cli', href: abs(m, '/docs/cli'), title: 'CLI', description: agent.cli })
  }
  if (m.surfaces?.sitemap !== false) {
    resources.push({ type: 'application/xml', rel: 'sitemap', href: `${m.canonical}/sitemap.xml`, title: 'Sitemap', description: 'Every published page.' })
  }

  return {
    schema: 'https://agentready.org/spec/ai-catalog/v1',
    name: m.name,
    canonical: m.canonical,
    description: m.oneLiner,
    // Deterministic on purpose. `new Date()` here dirtied all 26 committed
    // catalogs every midnight, so `--check` failed for a reason nobody changed.
    ...(m.updated ? { updated: m.updated } : {}),
    owner: m.entity?.legalName || m.brand || null,
    resources,
    policies: {
      robots: `${m.canonical}/robots.txt`,
      training: m.policy?.training || 'allow',
      contact: m.entity?.email ? (/^[a-z][a-z0-9+.-]*:/i.test(m.entity.email) ? m.entity.email : `mailto:${m.entity.email}`) : null,
    },
  }
}

function abs(m, p) {
  if (!p) return p
  return /^https?:/.test(p) ? p : `${m.canonical}${p.startsWith('/') ? '' : '/'}${p}`
}
