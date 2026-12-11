# PERSONA: agenticincome.ai (hub), Blueprint and offers funnel

Author: Claude (Sonnet 5.5), 2026-12-10, revision 1. Review state: unreviewed draft. Every row is a hypothesis until the waitlist price-band answers or sales confirm it.

Primary persona: P1 Solo operator  | Secondary: P2 Indie builder (reaches the site through the MCP server and skills)

Estate persona cards (P1 to P10) live in `starlight/strategy/` once the estate pack is merged. Until then the cards are in the private growth pack page referenced in the PR description.

## Situation

A person with a day job, a small shop or a freelance practice who wants agent-run income and has seen demos but has no working loop.

## Job to be done

Build one working agent-run offer and keep a receipt for each step. Copy states the capability gained and never promises income (repo rule for the Challenge and offers).

## Trigger events

Layoff or contract end, a side-income goal, watching an agent demo, hitting the limit of hourly work.

## Top 3 objections and the page element that answers each

| Objection | Answer on the page |
|---|---|
| Another course that promises income | `/proof` and `/trust`: show what ran, what it earned, what failed, with dates. No income claims without a source. |
| Will this work for me | `/readiness` and the workbench tools (`/workbench/offer-brief`, `/workbench/quote-review`, `/workbench/app-builder-cost`) give a personal result before any purchase. |
| I can build it myself | `/mcp` (17 tools per README.md, free to run) and the starter kit show the machinery. The Blueprint sells the sequence and the checks. |

## Proof on the page

Public contracts, the MCP endpoint, the workbench tools, delivery pages, `/disclosure`. Add: a dated scoreboard row per offer with units sold and refunds once any exist.

## CTA ladder

- Primary: Get the Blueprint (Polar holds EUR 59 and USD 67, one price per currency, read 2026-12-10; Frank sets any change). Until the gate passes and checkout returns 200, the primary CTA is the waitlist.
- Secondary: free Starter Kit (`/start`).
- Tertiary: community (Circle) and newsletter.

## Where they come from

Google search to blog posts, GitHub (skills library, MCP listing), LinkedIn, newsletter. Measured shares: none for this domain yet. [OPEN]

## Price band and evidence status

Hypothesis. Evidence needed: waitlist price-band answers (gate G5), then first sales.

## Words to use / avoid

Use: build, offer, receipt, scope, inspect, ownership. Avoid: passive income promises, guaranteed, get rich, unlimited, and internal language (queue, swarm, harness, operator, tier).

## Disclosure and claims rules

Per `CLAUDE.md`: every affiliate link is disclosed inline before the click (`AffiliateDisclosure.tsx`), never footer-only. Every tool recommendation names a credible non-affiliate alternative first. Callers handle a `null` link from `lib/affiliate.ts` with plain text. Commission claims use `commissionVerifiedAt` and `commissionSourceUrl` from `data/programs.json`. No result number appears without a dated source. Pages pass the humanizer and a claims audit before merge.

Model alignment: `AGENTS.md` names scoped Agent-as-a-Service implementation as the primary model, with digital products as a supporting model. The estate December plan leads with the Blueprint. Frank needs to confirm which framing the public site leads with before copy changes. Public copy must not use queue, swarm, harness, operator or internal-tier language.

## Owner agent and verifier

Owner: income-lane agent. Verifier: a different harness through `node tools/pr-gate.mjs` signs the exact head SHA. Money paths (price, checkout, refunds) stay with Frank.

Last reviewed: 2026-12-10 (draft, not yet reviewed by Frank)
