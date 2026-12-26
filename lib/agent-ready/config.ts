import type { SiteConfig } from './index'
import { isCheckoutLive } from '../polar'

/**
 * Site config for agent-ready. Fields marked _generated are seeds from
 * properties.graph.json and the live page. A human owns the summary and the
 * contact; a guessed inbox here becomes a false disclosure on every manifest.
 *
 * tools mirrors the real registrations in app/api/mcp/[transport]/route.ts so
 * the discovery manifest and POST /api/mcp never disagree.
 */
const config: SiteConfig = {
  "id": "agenticincome",
  "name": "Agentic Income",
  "canonical": "https://www.agenticincome.ai",
  "summary": "Turn a customer observation into a costed offer and one market test. Keep the evidence and the editable brief, or scope an agent implementation.",
  "summarySource": "measured:meta-description",
  "audience": "operators and creators building recurring AI-tool income systems",
  "status": "live",
  "lastVerified": "2026-12-19",
  "contact": null,
  "contactSource": "unpublished",
  "inference": {
    "model": "none",
    "hosted": false,
    "scope": [],
    "note": "Public pages and the 17 MCP tools run no model inference; the MCP server makes zero model calls. Any offer workflow runs in the visitor's own tools."
  },
  "offers": [
    {
      "id": "starter-kit",
      "name": "Income Flywheel Starter Kit",
      "state": "live",
      "priceBand": "free",
      "url": "/offers/starter-kit"
    },
    {
      "id": "blueprint",
      "name": "Agentic Income Blueprint",
      "state": isCheckoutLive('blueprint') ? 'live' : 'waitlist',
      "priceBand": "$67",
      "url": "/offers/blueprint"
    },
    {
      "id": "claims-guard-pack",
      "name": "Claims Guard Pack",
      "state": isCheckoutLive('claims-guard-pack') ? 'live' : 'waitlist',
      "priceBand": "$39",
      "url": "/offers/claims-guard-pack"
    },
    {
      "id": "abos-pack-bundle",
      "name": "Agentic Business OS Pack Bundle",
      "state": isCheckoutLive('abos-pack-bundle') ? 'live' : 'waitlist',
      "priceBand": "$99",
      "url": "/offers/abos-pack-bundle"
    },
    {
      "id": "vibe-os-pack",
      "name": "Vibe OS Pack",
      "state": isCheckoutLive('vibe-os-pack') ? 'live' : 'waitlist',
      "priceBand": "$24",
      "url": "/offers/vibe-os-pack"
    },
    {
      "id": "agent-team-pro",
      "name": "Agent Team Pro",
      "state": isCheckoutLive('agent-team-pro') ? 'live' : 'waitlist',
      "priceBand": "$129",
      "url": "/offers/agent-team-pro"
    },
    {
      "id": "private-intel",
      "name": "Private Intel",
      "state": isCheckoutLive('private-intel') ? 'live' : 'waitlist',
      "priceBand": "$19/mo",
      "url": "/offers/private-intel"
    }
  ],
  "tools": [
    "draft_offer_experiment",
    "list_income_models",
    "get_income_model",
    "search_partner_programs",
    "get_partner_program",
    "list_products",
    "fit_check",
    "get_playbook",
    "describe_income_graph_schema",
    "get_reference_income_graph",
    "review_income_graph",
    "draft_income_graph",
    "draft_income_system_manifest",
    "export_income_system_tasks",
    "search_digital_economies",
    "list_supply_costs",
    "calculate_unit_margin"
  ],
  "pages": [],
  "surfaces": {},
  "_generated": {
    "at": "2026-12-19",
    "from": "products/catalog.json + app/api/mcp/[transport]/route.ts + live page",
    "tier": "tier-2",
    "brand": "Income",
    "repo": "repos/agenticincome",
    "readinessPct": 75,
    "readinessGrade": "B"
  }
}

export default config
