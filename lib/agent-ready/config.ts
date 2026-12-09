import type { SiteConfig } from './index'

/**
 * Site config for agent-ready. Fields marked _generated are seeds from
 * properties.graph.json and the live page. A human owns the summary and the
 * contact; a guessed inbox here becomes a false disclosure on every manifest.
 */
const config: SiteConfig = {
  "id": "agenticincome",
  "name": "Agenticincome AI",
  "canonical": "https://www.agenticincome.ai",
  "summary": "Turn a customer observation into a costed offer and one market test. Keep the evidence and the editable brief, or scope an agent implementation.",
  "summarySource": "measured:meta-description",
  "audience": "operators and creators building recurring AI-tool income systems",
  "status": "live",
  "contact": null,
  "contactSource": "unpublished",
  "offers": [
    {
      "id": "agentic-income",
      "name": "Agentic Income",
      "state": "waitlist",
      "priceBand": "unpriced",
      "url": "/#waitlist",
      "note": "UNGATED"
    }
  ],
  "pages": [],
  "surfaces": {},
  "_generated": {
    "at": "2026-12-09",
    "from": "properties.graph.json + logs/readiness/latest.json",
    "tier": "tier-2",
    "brand": "Income",
    "repo": "repos/agenticincome",
    "readinessPct": 75,
    "readinessGrade": "B",
    "note": "summary, audience and contact are seeds. Replace contact with a real inbox before deploying; a config with an unmonitored address is a disclosure that fails."
  }
}

export default config
