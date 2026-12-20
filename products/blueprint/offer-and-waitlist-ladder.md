# Offer and waitlist ladder: one schema, one threshold set, one price band

> **Part of the Agentic Income Operating Desk Blueprint v3.0 · Personal commercial license.**

A self-serve ladder has four rungs, and most ladders break in the same two places: the price band drifts between the page, the table, and the checkout, and the build-or-cut decision is written twice with different numbers. This file keeps one offer schema, one threshold set, and one price band, and it validates every paid rung against a real waitlist before you package anything.

---

## 1. The four-stage self-serve offer ladder

Design your ladder so every rung solves the exact bottleneck created by completing the previous rung:

| Stage | Price band | Buyer job | What ships | Access & validation gate |
|---|---|---|---|---|
| **Stage 01 · Entry (`entry`)** | `Free ($0)` | Complete one concrete 30-minute win and verify your teaching quality firsthand | Direct on-site Markdown checklist, starter template, or open-source MIT CLI | Live on-site from Day 1; zero login wall required to read or download |
| **Stage 02 · Focused pack (`pack`)** | `$24 to $39` | Automate or audit one narrow, recurring task without assembling files from scratch | Single-purpose skill pack, script utility, or pre-publish audit checklist (`PRODUCT.md` + `.zip`) | Gated `#request-access` waitlist until 10+ qualified requests land in a 30-day window (decision table in Section 2) |
| **Stage 03 · Operating system (`system`)** | `$67 to $129` | Install the complete multi-file desk, templates, CSV ledgers, and verification runbooks | Versioned multi-file blueprint or 4-pack governance bundle with `MANIFEST.json` SHA-256 digests | Inspectable file tree before purchase (byte sizes, line counts, and a partial sample of each file) + 30-day no-questions Polar.sh refund |
| **Stage 04 · Continuity & sprints (`continuity`)** | `$19/mo` or `Scoped proposal` | Stay current on monthly partner/pricing diffs, or get a workflow implemented on an isolated git branch | Monthly dated `YYYY-MM-BRIEF.md` report, or a milestone-gated repository sprint (`scope-first`) | Continuity gated until 3 sample briefs exist; sprints take zero on-site payment before written scope |

### Why `$24 to $129` is the one-time self-serve band

Every one-time rung above sits inside `$24 to $129`, and that band is the only one this file states.

Below `$24`, a one-time file pack cannot absorb merchant-of-record cost plus support time: Polar Starter charges `5% + $0.50` per transaction (verified 2026-09-28 at [polar.sh/docs/merchant-of-record/fees](https://polar.sh/docs/merchant-of-record/fees)), so a `$19` sale nets under `$17.50` before a single support reply. Above `$129`, technical buyers reasonably expect live onboarding calls, custom troubleshooting, or team SLAs, which a self-serve file pack does not provide. Inside the band, a buyer can read verbatim file excerpts, check the refund policy, and purchase asynchronously in three minutes without a sales call.

The `$19/mo` continuity rung is the one deliberate exception: it is priced per month rather than per artifact, and twelve months of it (`$228`) sits well above the one-time floor. Do not use it to justify a one-time price below `$24`.

---

## 2. Waitlist-first validation protocol (never fake a live checkout)

Before you spend 30 hours packaging a new paid SKU, publish its honest `PRODUCT.md` specification and measure real buyer intent:

1. **Write the `PRODUCT.md` contract first (60 minutes):** List the exact planned file tree, target price, license terms, and an explicit `"Who should skip this"` section.
2. **Expose the specification publicly on `/offers/<slug>`:** Render `status: "checkout gated: packaged zip and Polar upload pending"` in your catalog JSON. Never render a fake "Buy Now" button that leads to a "Coming Soon" modal; deceptive door-test buttons destroy technical credibility.
3. **Collect `#request-access` signups tagged by `offer-<slug>`:** Tell the visitor plainly whether their request is stored in your webhook CRM or routed via concierge email, and confirm that zero payment is taken while gated.
4. **Apply one decision table at Day 30.** This is the only threshold set in the file; the Stage 02 gate in Section 1 refers to it.

### The one build-or-cut decision table

| Qualified requests in the 30-day window | Decision |
|---|---|
| **10 or more** | Build. Assemble the v1.0 archive, generate `MANIFEST.json`, upload to Polar.sh, complete a test purchase in sandbox and then a real-card purchase, and move `status` to `"for sale"` |
| **5 to 9** | Do not build yet. Rewrite the positioning (headline, named buyer job, price band) and run one more 30-day window, then apply this table again. One revision only: a second miss is a cut |
| **Under 5, with 300 or more qualified offer-page views** | Cut. Interview the signups you have, archive the SKU spec cleanly, and test a different bottleneck before sinking build weeks into an unwanted pack |
| **Under 5, with fewer than 300 qualified offer-page views** | No verdict. The page has not been seen enough to measure demand. Keep the waitlist, do not build, and fix distribution first |

**Definitions, so the counts cannot be argued with later:**

- **Qualified request:** one distinct person who submitted the `#request-access` form on that specific offer page, tagged `offer-<slug>`, with a working reply address. Duplicates from the same address, internal or test submissions, and requests that arrived through any other route do not count.
- **Organic:** the request came from your own pages, search, or an unpaid mention. Traffic you paid for is not a demand signal about the product; count it separately and never add it to the table above.
- **Qualified offer-page view:** a page view of `/offers/<slug>` from a session that is not yours, not a bot, and not a preview deployment. Both the numerator and the denominator come from the same analytics export, on the same day.

---

## 3. Copyable TypeScript and JSON offer contract

One schema, one set of field names. Drop this into `lib/offers.ts` and your catalog JSON (`products/catalog.json` in the workspace layout described in `operating-desk-architecture.md`) so your public UI, MCP server, and checkout route read the same record. The field names below are the ones the live store already uses (`id`, `name`, `price_cents`, `interval`, `status`, `delivery`, `license`); if you keep your own catalog, keep these names rather than translating them.

```typescript
export type OfferStage = 'entry' | 'pack' | 'system' | 'continuity'

// Closed status set. The two open prefixes carry your own delivery note, for example
// "for sale: private delivery via Polar" or "checkout gated: zip not packaged".
export type OfferStatus = 'draft' | `checkout gated${string}` | `for sale${string}`

export type OfferDelivery = {
  type: 'polar-files' | 'on-site'
  path: string
  files: string[]
}

export type OfferRecord = {
  id: string
  name: string
  price_cents: number
  interval: 'month' | null
  status: OfferStatus
  ladderStage: OfferStage
  description: string
  delivery: OfferDelivery
  license: string
  checkout: {
    provider: 'internal' | 'external'
    envKey?: string
    fallback: 'request-access' // the only permitted fallback
  }
}
```

### The three status values and what each one permits

| `status` | Checkout | What the page shows |
|---|---|---|
| `draft` | Closed | The specification only. No price, no buy control |
| `checkout gated: <reason>` | Closed | Price labelled as a list price, plus the `#request-access` form |
| `for sale: <delivery note>` | Open | Live buy control, with `#request-access` kept below it as the fallback |

### One guard, so "fail-closed by construction" is a property and not a label

```typescript
const SALE_PREFIX = 'for sale'

function checkoutReleased(): boolean {
  const release = process.env.CHECKOUT_RELEASE?.trim().toLowerCase()
  const sandbox = process.env.POLAR_SERVER?.trim().toLowerCase() === 'sandbox'
  return (release === 'sandbox' && sandbox) || (release === 'live' && !sandbox)
}

export function checkoutState(offer: OfferRecord): 'open' | 'request-access' {
  if (!checkoutReleased()) return 'request-access'
  const status = offer.status.trim().toLowerCase()
  if (!status.startsWith(SALE_PREFIX)) return 'request-access'
  if (!process.env.POLAR_ACCESS_TOKEN?.trim()) return 'request-access'
  if (!offer.checkout.envKey || !process.env[offer.checkout.envKey]?.trim()) return 'request-access'
  if (offer.price_cents <= 0) return 'request-access'
  return 'open'
}
```

`'request-access'` is the only value the fallback field accepts, and it is the only branch this function can return when anything is missing. There is no third state and no fail-open default. It applies the same `CHECKOUT_RELEASE` / `POLAR_SERVER` release approval and the same `POLAR_ACCESS_TOKEN` plus product-ID credential checks as the companion handler in `polar-fulfillment-checklist.md`, so unsetting the release switch closes the CTA as well as checkout.

### Matching `products/catalog.json` entry

```json
{
  "id": "claims-audit-kit",
  "name": "Pre-Publish Claims Audit Kit",
  "price_cents": 3900,
  "interval": null,
  "status": "checkout gated: packaged zip and Polar upload pending",
  "ladderStage": "pack",
  "description": "Deterministic 5-gate copy and disclosure checklist for technical publishers. Evaluates earnings claims, dated vendor citations, inline FTC disclosures, and page clarity. Editorial tool only, never legal advice.",
  "delivery": {
    "type": "polar-files",
    "path": "/delivery/claims-audit-kit",
    "files": [
      "products/claims-audit-kit/00-README.md",
      "products/claims-audit-kit/SKILL.md",
      "products/claims-audit-kit/rules.json",
      "products/claims-audit-kit/MANIFEST.json"
    ]
  },
  "license": "Personal commercial license for the buyer's own repositories. Not for resale or redistribution.",
  "checkout": {
    "provider": "internal",
    "envKey": "POLAR_PRODUCT_ID_CLAIMS_AUDIT_KIT",
    "fallback": "request-access"
  }
}
```

Every field in that object is a field of `OfferRecord`, at the same name and type. If you add a field to one, add it to both in the same commit.

---

## 4. Pre-publish copy audit for every offer page

Before committing any offer update to `lib/offers.ts` or `products/*/PRODUCT.md`, verify all six lines below pass:

- [ ] **Deliverable 1:1 parity:** Every bullet in `delivery.files` exists on disk with the byte count and digest your manifest states, or the page is explicitly labelled `product-specification` while waitlist-gated.
- [ ] **Zero outcome or earnings promises:** Search the draft for `earn`, `passive`, `guaranteed`, `autopilot`, multiplier slogans, `ROI`, and `$` figures; ensure `$` appears only in verified vendor prices, product prices, or explicitly labeled arithmetic scenarios.
- [ ] **Candid `"Skip this if"` block:** Names at least two concrete buyer profiles who should *not* buy (for example, buyers needing legal counsel, video courses, or done-for-you implementation).
- [ ] **Open-source transparency (when packaging MIT code):** If the underlying skill or script is MIT-licensed in a public GitHub repository, state that plainly on the offer page and link the public repository so buyers pay knowingly for the curated, checksummed bundle.
- [ ] **Refund clarity above the fold:** States the exact 30-day no-questions refund mechanism via your merchant of record before the buyer clicks checkout.
- [ ] **Punctuation and voice restraint:** Sentence-case headings, zero `ALL CAPS` hype badges, zero rhetorical contrast formulas, and zero internal orchestration jargon. The blocklist for that last item is: `queue`, `swarm`, `harness`, `operator`, `internal tier`, `coordination`, `orchestration`. Search the rendered page for each word before you ship.
