# Homepage Page Spec — 2026-07-24

## Audience

Founder-led teams with one valuable workflow or domain advantage who need a
credible revenue system implemented, not a broad AI transformation pitch.

## Conversion

Primary: inspect and request the scoped Implementation Sprint. Secondary:
inspect and run the public Agentic Income system. Product and research routes
remain available for lower-commitment users.

## Scene Order

1. Category, promise, implementation CTA, public-source CTA, four-stage product proof, artifact rail.
2. Agent-as-a-Service, products, open source, editorial authority.
3. One inspectable workflow with exact command, source links, output artifact, and human publish gate.
4. Offer ladder with explicit access and pricing states.
5. Dated, disclosed recommendation method.
6. Research and final implementation CTA.

## Public install contract

- Every executable install command must run against
  `https://github.com/frankxai/agentic-income-skills`.
- Public source and MIT links must resolve to that public repository or one of
  its files.
- The public command path is the repository's actual package surface:
  `income:init`, `income:validate`, and `test`.
- Do not advertise a Claude marketplace, plugin command, or one-command install
  that depends on the private application repository.
- Do not link the private application repository from `app/`, `components/`, or
  `lib/`.

No hero video or WebGL is introduced by this repair. Existing composition,
motion, responsive behavior, and visual tokens remain unchanged.

## Command preview truth repair — 2026-10-16

Surface: `/command` metadata and introductory copy, plus `components/IncomeCommandDesk.tsx`.

The route is a public illustrative interface. No account identity, access-control boundary,
live agent fleet, approval queue, revenue, CI result, or activity receipt is established by
this page. Display unconnected or unverified values and explicitly illustrative workflow
examples. Do not use relative timestamps, green verified states, fleet counts, or passing
checks as substitutes for connected evidence. The connected-activity view remains empty.

This repair changes text and example data in the existing composition. Authentication,
telemetry, data adapters, commerce, and production release remain separate implementation
work. Recheck desktop, mobile, keyboard, and reduced-motion output before promotion.

## Evidence Observatory Private Review Dashboard — 2026-11-02

Surface: Standalone HTML artifact generated via `scripts/query-observatory.mjs --format html` backed by `lib/observatory-health.mjs`.

### Audience

Internal research editors, systems architects, and review teams evaluating catalog evidence health, coverage completeness, and observation conflicts before any public ranking or commercial claims.

### Purpose and Conversion

The dashboard enforces the core thesis: "Evidence before rankings." It is an internal triage and audit tool, not a public promotion or customer portal. Outcome: pinpoint evidence freshness decay, missing core dimensions, and conflicting observations to prioritize research queue tasks.

### Scene Structure

1. **Header & Provenance**: Category eyebrow (`AGENTIC INCOME / PRODUCT INTELLIGENCE`), headline, snapshot timestamp, and audit timestamp with explicit unapproved publication notice.
2. **Evidence Metrics Grid**: 8 responsive metric cards displaying products in scope, distinct linked sources, total observations, mean tested coverage, stale sources (> policy threshold), ranking gate eligibility count, mean scored coverage, and unverified revenue status ("Unknown").
3. **Operational Policy Thresholds**: Clear callout of the 70% weighted coverage bar and mandatory tested outcome reliability, unit economics, and retention criteria.
4. **Interactive Catalog Filter**: Live client-side search input filtering across product name, layer, model, and evidence with an active match counter.
5. **Product Detail Cards**: Structured articles with layer badge, customer job, revenue model, revenue evidence level, native `<meter>` bars for scored and tested coverage, eligibility status badge, and an expandable `<details>` evidence drawer revealing unknown dimensions, linked sources with freshness tags, and signal counts.
6. **Integrity & Security Footer**: Explicit boundary declaration documenting zero external connections, credentials, or tracking.

### Design Contract & Accessibility

- Standalone zero-dependency HTML with strict CSP (`default-src 'none'; script-src 'sha256-...'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'`).
- Fully escaped dynamic text preventing HTML injection.
- Keyboard accessible with distinct emerald `:focus-visible` outlines (`outline: 3px solid #10b981; outline-offset: 4px`).
- Mobile responsive layout reflowing the metrics grid from 4 to 2 columns below 650px.
- Dedicated print stylesheet hiding search and expanding details for archival reporting.

## Offer ladder, file-tree inspection, and starting-kit fit check — 2026-11-03

Surface: `/offers`, `/offers/[slug]`, `/start`, `components/PackInspector.tsx`,
`components/OperatorFitCheck.tsx`, `components/ProductLadder.tsx`, `lib/pack-manifests.ts`,
and `public/images/products/plate-*.svg`.

1. **Inspect-before-you-buy workbench (`PackInspector`):** Every offer route renders file
   excerpts, byte sizes, and line counts generated deterministically by
   `scripts/build-pack-manifests.mjs` from verified repository files (`products/catalog.json`
   deliverables, `public/downloads/agentic-income-starter-kit.md`, `products/*/PRODUCT.md`,
   and `products/FULFILLMENT_RUNBOOK.md`). No fictional file sizes or synthetic excerpts are
   displayed.
2. **Starting-kit fit check (`OperatorFitCheck`):** Four-question customer-facing diagnostic
   on `/start` and `/offers` computing a deterministic Week-1 checklist locally (`lib/fit-check.ts`)
   with a one-click `Copy Markdown plan` action. Optional email capture is disclosed as a
   general release-updates subscription that does not send or store diagnostic answers.
3. **Fail-closed checkout and fallback anchor:** `products/catalog.json` governs Polar
   availability (`lib/polar.ts`). Non-free offers without a legacy static checkout URL retain
   `#request-access` on `/offers/[slug]` so `PolarCheckoutButton` and `/api/checkout` GET
   fallbacks always resolve to a reachable form.

## Blueprint preview boundary, Codex, 4 November 2026

Author: Codex (OpenAI). Revision: 1. Source: Vercel finding
`01M6J55D5BAMAXNA2W773AVTB1` at `e427da72ce2a3ca28777ca87658c29fab12692ef`.
Review state: source regression verified; preview and release checks pending.

The public CSV excerpt uses a separate, explicitly chosen header and two real
records from the delivered file. Its badge says `2-row CSV sample`. File sizes,
line counts and the seven-file package continue to describe the complete paid
delivery. A short protected file needs an explicit partial sample; generation
fails before replacing the last safe manifest when a whole file would be exposed.
Complete public Starter Kit samples remain allowed. This limits preview data;
it supplies no buyer authorization or repository access control.

### Preview guard refinement, Codex, 4 November 2026, revision 2

Source: independent Claude review of `a7e1958`, findings A1 to A6.
Review state: implementation and new exact-revision checks pending.

Protected excerpts must fit within half the meaningful source lines and half
the normalized UTF-8 bytes. The CSV sample must match the header and exactly
the first two records, keeping the inspector's line numbers accurate. Empty,
short, whitespace-padded, near-complete and byte-heavy excerpts fail before
the safe manifest is replaced. The existing sample and paid delivery stay the
same. Complete public Starter Kit excerpts remain allowed.

### Fail-closed preview defaults, Codex, 4 November 2026, revision 3

Source: independent Claude review of `5bf2299`, findings N1, N2, N3 and N5.
Review state: new source and exact-revision verification pending.

Line and byte limits ignore interior blank lines and surrounding whitespace.
New file reads are protected by default; existing public specifications and the
sample issue are explicitly public. Every authored protected sample must be a
contiguous prefix of its source, so the inspector's line numbers remain true.
The CSV badge and its record limit share one value. Current public excerpts,
paid delivery files and product classifications stay the same. These limits
prevent accidental overexposure; they do not provide buyer access control.

## Cinematic homepage scroll film, Claude, 12 November 2026

Author: Claude (Anthropic). Direction: Frank, 2026-11-12. Contract: `docs/design/cinematic/design-lock.md`.
Surface: `app/page.tsx` and `components/motion/`. Protected surface `homepage`, kind evolve.
This entry supersedes the 2026-07-24 line "Existing composition, motion, responsive behavior, and visual tokens remain unchanged" for composition and motion. Tokens, audience, conversion and the public install contract are unchanged.

### Scene order

1. Opening stage: kicker, h1, sub, both actions, MCP terminal with the real `fit_check` answer.
2. Build path: Audit, Architect, Implement, Verify, Human gate, each with one repository artifact read at build time. Then the existing `AgentWorkflowProof` run, moved up from after the MCP section so the method is followed directly by its worked example.
3. Three delivery routes from `data/income-models.json`: summary, execution, timeframe, risk boundary.
4. Partner economics board from `lib/affiliate.ts`, with a new Verified column: date and source host per row.
5. MCP tools, doctrine lines, catalog with the same availability logic as before.
6. Close: both primary actions repeated, then the network handoff.

### Jobs

- Positioning: h1, sub and kicker word for word, first in the document.
- Proof: real MCP output, the build path artifacts, the unchanged workflow proof and its two source links.
- Income truth: routes and partner terms read from the same data through the same functions; each now shows its source or verification date.
- Next step: both hero actions unchanged and repeated in the close; every other link kept.

### Data shown that was not shown before

All read at build time, none authored: `incomeModels.updatedAt`, `catalog.updatedAt`, per-program `commissionVerifiedAt` and `commissionSourceUrl`, `package.json` scripts `audit:affiliate` and `merge:gate`, the first Starter Kit file row from `lib/pack-manifests.ts`, and counts derived from `catalogRefusal`.

### Boundaries

Repository paths are cited in mono and not linked: the application repository is not linked from `app/`, `components/` or `lib/`. Source links in the board go to each program's own terms page, never to a compensated link.


## Homepage waitlist capture, Claude, 13 November 2026 (WEB-01b)

Surface: `app/page.tsx`, protected surface `homepage`, kind evolve. One block, `components/HomeWaitlist.tsx` (`#waitlist`), placed directly after `AgentWorkflowProof`, before the delivery routes scene.

- Job: let a reader ask for one email when new packs open. Product `agentic-income` from the estate registry (`data/waitlist-products.json`). Source of the form: `lib/demand-capture/` (PROVENANCE.md).
- States: checking, closed, idle, error, confirmed. Closed is the default whenever the server cannot say the list is open (no KV pair, store failure, request failure); it shows no form. Confirmed is inline and carries one next step, the fit check at `/start`. Steps inside the form: email and consent, then three optional questions (the "questions" state, with Skip), then done. The block changes height between these states (about 414 px idle, 977 px with the questions open at 1440x900).
- Scroll interaction: the delivery routes scene below is pinned by ScrollTrigger from measured positions. `HomeWaitlist` observes its own height with a `ResizeObserver` and calls `ScrollTrigger.refresh()` on the next frame when the height changed. Check: `docs/design/waitlist-glass/README.md` section "Pinned deck check".
- Boundaries: no figure, count, countdown or founding benefit is shown; the public count appears only at or above the registry threshold. No outcome claim. Joining charges nothing and is not checkout. `/api/subscribe` and `EmailCapture` are untouched.
- Keeps: positioning, proof, income truth and the next-step actions are unchanged; this block adds one more next step.
- No change to the nav: `liquid-gl` was not added (167,480 B minified over the 150 KB budget; a `blob:` worker the CSP blocks). The existing CSS glass stays.

## Offer evidence brief, November 2026

The customer is a founder or consultant deciding whether a buyer signal merits a paid offer test. The entry route is `/workbench/offer-brief`, linked from the homepage, workbench and challenge. The existing graph remains available for deeper review. The new page first exposes a clearly identified fictional brief, its literal source, unit assumptions and decision threshold.

A three-section editor accepts one dated source, an untested offer and a bounded experiment. Editing marks the last generated version stale and disables both exports until recalculation. Markdown preserves the decision for discussion. JSON opens in the same editor and recomputes derived values. The optional connected-assistant handoff names exactly which pasted fields leave the browser and stays under the owner's control. Pricing, outreach and spending remain human decisions.

## Access requests when intake is closed

Across offer, start and delivery pages, the access panel checks its existing
intake route before requesting an address. A closed destination links directly to
the free Starter Kit. A configured mailbox offers a user-sent email draft. Only a
configured webhook accepts an address inline.

## Challenge sign-up truth repair, Claude, 18 November 2026

Surface: `app/challenge/page.tsx`, not a protected surface. Copy and one removed control; no layout, token or motion change.

- Finding: the page asked for an address under "One honest, concrete build step a day, by email" and confirmed with "Day 1 ... is on its way". No challenge email exists in this repository, and `/api/subscribe` keeps no address unless `SUBSCRIBE_WEBHOOK_URL` is set. Production reported `captureMode: "unwired"` on 18 November 2026.
- Change: the `EmailCapture` block is removed from `/challenge`. The section below it now says the challenge is the page, with no sign-up and no email. The seven day cards and their links are unchanged.
- Boundary: do not add an email field or a follow-up promise here until a sender and a store both exist. `tests/stale-claims.test.mjs` holds the check. `EmailCapture` and `/api/subscribe` on `/start`, `/offers/*` and `/delivery/*` are untouched.

## Quote-review pilot field note

A sales lead and finance owner arrive from the research index to decide whether a scoped quote-review pilot merits a real buyer test. The article names the sample and its modeled status before showing costs. The cost breakdown, four-hour rework scenario and buyer-capacity calculation give the reader one decision to inspect. Acceptance belongs to the finance owner.

The page offers an editable JSON brief and a Markdown case. The existing offer workbench opens the JSON and recalculates its derived economics. One record supplies all three editions. The canonical page is `/blog/quote-review-pilot`.

## Quote-review workbench · 2026-11-28

At `/workbench/quote-review`, a sales lead can price a review of ten quotes and a finance owner can inspect what happens when human review overruns. The worked case and the main workbench both open the instrument. The two editable assumptions are fee and review hours.

The first result shows euros retained per pilot before fixed costs. The stress case adds four review hours. Keep monthly break-even in whole pilots and buyer payback in months. State the value of redeployed time separately from cash savings. The user can carry the chosen assumptions into the existing brief editor, download the editable JSON, or print a decision memo. The source case and fixed assumptions are available from the same screen.

The price negotiation disclosure compares a 20% contribution margin after rework with a four-month buyer payback target. When the price window is empty, show the seller’s cost reduction or the buyer’s extra monthly value needed to close the gap. The scenario API, print memo and editable brief carry the same bounds.

## Pricing AI work field note, 28 November 2026

A sales lead and a finance owner use `/blog/pricing-ai-work` to identify the billed unit, compare a downside seller fee with a buyer’s payback ceiling, and choose which assumption to test. A reader can open the quote-review calculator or inspect the source observations and scenario inputs in a public JSON download.

The route reuses the existing research article layout and type styles. Four offer descriptions cite five provider guides plus one database description, with USD amounts scoped to the named products. A separate EUR ledger shows the formula and result on each row. Datelines, source URLs and machine-readable units travel with the observations. The blog registry, sitemap and LLM index point to the edition. Both reading and export work without signing in.

## MCP tool reference, 28 November 2026

Surface: the tool reference on `/mcp` (`app/mcp/page.tsx`). Not a protected surface. Copy, hrefs, checkout, and prices stay as they are.

A reader checking a tool on a phone has to read the Returns sentence, including the availability line that checkout is not live, without scrolling sideways. Below the `md` breakpoint (768px) each tool is one stacked row in the existing bordered panel: the tool name, Arguments, then Returns. From 768px up the three-column table stays. The stack starts at `md` rather than `sm` because at 640px the table fits the page but the Returns column shrinks to about 175px. Tool names and argument strings are identifiers. The `#tool-reference` heading clears the sticky nav.

## AI app builder cost calculator · 29 November 2026

The founder compares one accepted application across five builders using the same currency, acceptance criteria, hosting window and hourly rate. Show separate allocations for prepaid credits, other charges, hosting and hands-on time. Empty receipts have no price or recommendation. The downloadable five-receipt record and existing offer brief are the handoff. This is a founder worksheet with user-entered data.


## Request-to-Quote n8n planning prompt

Build → reference desk → create a browser-local brief → inspect and copy a versioned
planning prompt. The prompt requests a node plan, approval boundary, recovery path
and synthetic acceptance cases. The public reference contract and n8n documentation
appear beside the artifact. Sales and delivery commitments remain with the reviewer.

## Agentic Income Secrets sales page and shared funnel primitives, 8 December 2026

Author: OpenCode subagent, vercel/deepseek-v4.1-flash (design lane). Revision 1.
Constitution: e25fab4c5a0dac2ea8c7b91e9397972f5af4b454. Copy source: `docs/funnel/COPY-DECK.md`.
Review state: build, type, lint and rendered checks passed locally; independent provider review pending.

Surface: `app/secrets/page.tsx`, `components/funnel/` (`ApprovalTrace`, `ChapterSpecimen`,
`StreamLedger`, `PriceLine`, `StatusTag`, `BoundaryNote`, `FunnelSection`, `DocumentFrame`),
`components/Nav.tsx`, `app/globals.css`. No change to `app/funnel/`, `components/Funnel*Client.tsx`,
`lib/`, `data/`, `app/page.tsx`, `app/offers/` or prices.

### Buyer and job

A builder or consultant who already runs an agent setup and needs the commercial layer: which of
six streams their calendar and proof can carry, what the gate before publishing is, and what it
costs them to be wrong. The page answers one question before it asks for $47: does one of these six
clocks match mine.

### Conversion

Primary: `Get the playbook, $47` to `/funnel`. Secondary: `Read stream 01` to `#stream-01`.
Tertiary: `What is in the bundle` (desktop) and `See what is in the bundle` (docket) to `#included`.
Anchors `#selection`, `#stream-01`, `#included` resolve for the CTA ladder and email links.

### Section order

1. Field-manual hero, asymmetric 7/5: product line, headline, proposition, $47 and proposed status,
   the primary and secondary actions (the bundle link appears from 640px), the no-payment boundary,
   then the closed chapter folder on the right. A field note and the six clocks follow inside the
   same section.
2. `#selection` six-stream decision ledger, six ruled rows, one per stream.
3. `#stream-01` the opened chapter, with the approval trace in a sticky right margin.
4. Streams 02-06 as summaries only.
5. Failure modes and ownership as two editorial note columns.
6. `#included` package manifest with a status per item.
7. Fit and skip.
8. `#offer` the docket: $47, the $17 workbook, the guarantee, the payment boundary.
9. Twelve objections as native disclosures, then the final action.

### Product boundary

Stream 01 renders in full as the specimen. Streams 02-06 publish a title, a promise, time to first
dollar, maintenance floor, price band, three "what you get" lines and the skip line. Their
architecture tables, workflows, economics, failure modes and gate checklists are not in the public
HTML. One closing line states that the full chapters ship with the playbook. This replaces the
earlier behavior of publishing all six chapters while calling the product "proposed next build".

### Access states

The playbook is proposed. Checkout is not connected and no card is charged. The button reserves a
place in the founding cohort at $47. Fulfillment is not wired and the manifest says so. Every
status on the page is one of: on this page, proposed, included, not connected.

### Mobile

At 390 and 375 the first viewport holds the product line, headline, proposition, $47, proposed
status, the full-width 50px primary action, the no-payment note and the top of the real specimen.
The ledger becomes labelled rows, never a horizontal table. The approval trace becomes a vertical
spine and is ordered before the chapter. Body copy is 16px `#c7ccda`; links are 44px.

### Design record

The page follows the "signed field dossier" direction: dark archive ground, warm-paper chapter
specimens, one clipped document corner, annotation typography and the approval trace. Section
separation is space plus a rule; the only document enclosure on the view is the hero folder. The
shared `.cta` pill is not used on this page. Radial hero glows are removed. Radii follow DESIGN.md:
6px buttons, 3px status stamps, 9999px kept only for existing pills elsewhere.

