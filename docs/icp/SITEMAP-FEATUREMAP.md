# Sitemap and feature map: agenticincome.ai

Author: Claude (Sonnet 5.5), 2026-12-10, revision 1. Review state: unreviewed draft. Routes come from `app/**/page.*` in `origin/main` as of this branch. Live state comes from the commerce probe of 2026-12-09 and a fetch of `/offers` on 2026-12-10.

## Sitemap (by job)

| Job | Routes | Notes |
|---|---|---|
| Trust and proof | `/proof`, `/trust`, `/disclosure`, `/privacy`, `/readiness` | Every claim needs a dated source |
| Start | `/start`, `/challenge`, `/gifts` | Free entry points |
| Offers | `/offers`, `/offers/[slug]`, `/pack` | Paid offers currently show as waitlist |
| Fulfilment | `/checkout/success`, `/delivery/blueprint`, `/delivery/starter-kit`, `/delivery/private-intel`, `/delivery/[slug]` | Delivery pages exist before checkout is live |
| Tools | `/tools`, `/workbench`, `/workbench/offer-brief`, `/workbench/quote-review`, `/workbench/app-builder-cost` | Free personal results |
| Build and operate | `/build`, `/build/request-to-quote`, `/operate`, `/command`, `/design` | Build and run pages |
| Agents | `/mcp` | 17 tools over Streamable HTTP (per README.md), discovery at `/.well-known/mcp.json` |
| Content | `/blog` and 7 posts: best-ai-tools-faceless-youtube, elevenlabs-alternatives, personal-ai-coe-under-100, pricing-ai-work, quote-review-pilot, the-agentic-income-flywheel-2026, two-day-sprint-dissected | Hub for stream A (resource and affiliate) |

## Feature map

| Feature | State | Gap to revenue |
|---|---|---|
| Hub and offer pages | Listed as live in README.md [OPEN: not probed on 2026-12-10] | Buttons point at `/api/checkout` |
| Checkout (Polar) | Route exists; `POST /api/checkout` returned 503 `checkout_unconfigured` in the 2026-12-09 estate commerce probe (no receipt linked here; re-probe before relying on it) | Env, product link, test purchase, release flag, gate receipt |
| Blueprint delivery | Page exists | Canonical zip SHA to confirm (v3, v4 candidate and v4.2 are named in the 2026-12-07 founder packet; verify by SHA) |
| MCP server | Listed as live with 17 tools in README.md [OPEN: not probed on 2026-12-10] | Not monetised, acts as the free proof layer |
| Workbench tools | Pages exist in the app tree [OPEN: not tested on 2026-12-10] | Add email capture with price-band question |
| Blog | 7 posts | Disclose every compensated link before the click (not footer-only) and name a non-affiliate alternative first, comparison pages, internal links to offers |
| Waitlist capture | Needs the shared `packages/demand-capture/` on all paid offers | Replace any bespoke form |
| Analytics and attribution | Unknown [OPEN] | UTM and funnel id on every CTA |

## Funnels owned here (ids match the estate funnel map)

1. Income starter: `/start` to Blueprint.
2. Income bundle: `/offers` bundles (Vibe OS, Claims Guard, Bundle).
3. Tools to offer: workbench result to offer page.
4. Blog to offer: posts to `/offers/[slug]`.
5. MCP to skills: `/mcp` to the skills library.

## Next steps (not done in this PR)

Fix dead CTAs, choose the Blueprint price, wire capture to the shared package, add disclosure to blog posts. These touch money paths and need Frank and a different-harness signer.
