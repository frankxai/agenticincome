/**
 * JSON-LD (AR-READ-08) built from the same manifest as the visible page.
 *
 * Spec caveat this respects: most agents read page text, not <script> blocks.
 * JSON-LD is therefore the machine copy, never the only copy — `answerBlock()`
 * renders the same facts as visible HTML, and the two must agree.
 */

const ORG = '#organization'
const SITE = '#website'
const PRODUCT = '#product'

function clean(obj) {
  if (Array.isArray(obj)) return obj.map(clean).filter((v) => v !== undefined)
  if (obj && typeof obj === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(obj)) {
      const c = clean(v)
      if (c !== undefined && c !== null && !(Array.isArray(c) && c.length === 0) && c !== '') out[k] = c
    }
    return Object.keys(out).length ? out : undefined
  }
  return obj
}

export function organizationNode(m) {
  const e = m.entity || {}
  return {
    '@type': 'Organization',
    '@id': `${m.canonical}/${ORG}`,
    name: e.legalName || m.brand || m.name,
    alternateName: m.name,
    url: m.canonical,
    description: m.oneLiner,
    founder: e.founder ? { '@type': 'Person', name: e.founder } : undefined,
    address: e.location ? { '@type': 'PostalAddress', addressLocality: e.location } : undefined,
    email: e.email,
    sameAs: e.sameAs,
  }
}

export function websiteNode(m) {
  return {
    '@type': 'WebSite',
    '@id': `${m.canonical}/${SITE}`,
    url: m.canonical,
    name: m.name,
    description: m.oneLiner,
    inLanguage: 'en',
    publisher: { '@id': `${m.canonical}/${ORG}` },
  }
}

/** An offer's availability comes from the product catalog's sale gate. */
const CATALOG_PLAN_IDS = {
  'Income Flywheel Starter Kit': 'starter-kit',
  'Vibe OS Pack': 'vibe-os-pack',
  'Agentic Income Blueprint': 'blueprint',
  'Private Intel': 'private-intel',
  'Claims Guard Pack': 'claims-guard-pack',
  'Agentic Business OS Pack Bundle': 'abos-pack-bundle',
  'Agent Team Pro': 'agent-team-pro',
}

function availability(m, planName, catalog) {
  const catalogId = CATALOG_PLAN_IDS[planName]
  const product = catalog?.products?.find((item) => item.id === catalogId)
  if (product) {
    if (product.price_cents === 0) return 'https://schema.org/InStock'
    // Paid checkout is fail-closed: catalog status alone is not enough — it
    // also needs Polar credentials and CHECKOUT_RELEASE, which this static
    // manifest cannot observe. Paid offers are therefore never advertised as
    // InStock here; only the free Starter Kit is available today.
    return 'https://schema.org/OutOfStock'
  }
  switch (m.status) {
    case 'parked':
    case 'retired':
      return 'https://schema.org/Discontinued'
    default:
      return 'https://schema.org/OutOfStock'
  }
}

export function productNode(m, catalog) {
  const p = m.pricing || {}
  const isSellable = p.model === 'paid' || p.model === 'freemium'
  const isApp = Boolean(m.category && /software|app|platform|saas|tool/i.test(m.category))
  const offers = []
  if (Array.isArray(p.plans)) {
    for (const plan of p.plans) {
      const offer = {
        '@type': 'Offer',
        name: plan.name,
        price: plan.price ?? undefined,
        priceCurrency: plan.price == null ? undefined : plan.currency || p.currency || 'EUR',
        availability: availability(m, plan.name, catalog),
        url: m.surfaces?.pricing ? abs(m, m.surfaces.pricing) : m.canonical,
        description: plan.priceNote ? `${plan.priceNote}. ${plan.limits || ''}`.trim() : plan.limits || plan.includes?.join('; '),
      }
      offers.push(offer)
    }
  } else if (p.fromPrice != null) {
    offers.push({
      '@type': 'Offer',
      price: p.fromPrice,
      priceCurrency: p.currency || 'EUR',
      availability: availability(m, undefined, catalog),
      url: m.surfaces?.pricing ? abs(m, m.surfaces.pricing) : m.canonical,
    })
  }

  return {
    '@type': isApp ? 'SoftwareApplication' : 'Product',
    '@id': `${m.canonical}/${PRODUCT}`,
    name: m.name,
    description: m.answer.what,
    applicationCategory: m.category,
    operatingSystem: isApp ? 'Web' : undefined,
    audience: { '@type': 'Audience', audienceType: m.answer.who },
    brand: { '@id': `${m.canonical}/${ORG}` },
    offers: isSellable && offers.length ? offers : undefined,
  }
}

export function faqNode(m) {
  if (!m.faq?.length) return undefined
  return {
    '@type': 'FAQPage',
    '@id': `${m.canonical}/#faq`,
    mainEntity: m.faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

export function jsonLdGraph(m, catalog) {
  const graph = [organizationNode(m), websiteNode(m), productNode(m, catalog), faqNode(m)]
  return { '@context': 'https://schema.org', '@graph': clean(graph) }
}

/**
 * Product + FAQ only. The root layout already publishes the Organization and
 * WebSite nodes, so a page embedding this graph does not duplicate them.
 */
export function jsonLdSupplement(m, catalog) {
  const graph = [productNode(m, catalog), faqNode(m)]
  return { '@context': 'https://schema.org', '@graph': clean(graph) }
}

/** Ready-to-inject script tag. */
export function jsonLdScript(m) {
  return `<script type="application/ld+json">${JSON.stringify(jsonLdGraph(m))}</script>`
}

function abs(m, p) {
  return /^https?:/.test(p) ? p : `${m.canonical}${p.startsWith('/') ? '' : '/'}${p}`
}
