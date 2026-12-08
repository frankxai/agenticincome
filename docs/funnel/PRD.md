# PRD: Agentic Income Secrets funnel: defined offer ladder and purchase-decision logic

**Author:** PRD writer subagent, GLM-5.3-Flash (opencode-go)
**Date:** 2026-12-08
**Revision:** v1
**Repo:** agenticincome, worktree `C:\Users\frank\starlight\worktrees\agenticincome-funnel-secrets`
**Branch:** `agent/antigravity/income-secrets-funnel`
**Base revision:** [OPEN] (HEAD SHA at PRD acceptance not captured this session; verify with `git rev-parse HEAD` in the worktree)
**Owner of this PRD:** Frank Riemer (founder); amendments by the assigned funnel lane owners
**Review state:** draft

Evidence anchor: every claim in section 1b is traceable to a file read this session. Anything else would have been marked `[OPEN]`.

## 1. Job to be done

**Who:** A technical builder or solo founder who already runs an AI coding harness (Claude Code, Codex, OpenCode, Cursor), wants one real agentic income stream operating, and has hours per week, not a team.

**What they do today instead:** They either (a) read the free MIT skill repos (`frankxai/agentic-income-skills`) and assemble their own approach with no structure, or (b) land in the funnel's 19-item catalogue with no logic telling them what to buy first, what to buy given the stream they picked, or what a bundle contains beyond a one-line tagline. The free path costs them weeks of dead-end assembly; the paid path currently costs them an unpurchasable decision, because the core $47 product's deliverable list and the bundle contents are thin in the buyer-facing copy even though the underlying data exists.

**What this changes:** This slice makes the existing funnel honest and decidable end to end: every purchasable item gets an exact, file-level deliverable list rendered where the buyer can see it before paying, every one of the 19 catalogue items gets a deterministic disposition (primary, conditional, not sold in this funnel), and buyer state (chosen stream, skill level, tooling) drives the recommended next purchase instead of a flat item grid.

**Why now:** The funnel routes, state machine, and checkout adapter are already built and tested in this worktree (see section 1b). The missing pieces are content definition and decision logic, not infrastructure. This is the cheapest possible moment to close problem A and B, before billing connects and makes copy changes a live-commerce risk.

**The one measurable outcome:** A buyer can go from `/secrets` to `/funnel/fulfillment?order=<token>` and, at every step, see exactly what each dollar buys and exactly one recommended next purchase for their state, with the full `pnpm merge:gate` suite green and zero live billing.

**"Done" is defined mechanically as all of:**

1. Routes `/secrets`, `/funnel`, `/funnel/upgrade`, `/funnel/fulfillment`, `/catalog` render in a passing `pnpm build`.
2. `pnpm lint`, `pnpm type-check`, `pnpm test`, `pnpm links:check:static`, `pnpm verify:public` all exit 0 (the `merge:gate` script chains these with `build`).
3. A new automated test proves every catalogue item has a decision-table disposition and no page copy makes an unsupported income or outcome claim.
4. The checkout manifest still reports `providerStatus: 'ready_to_connect'` and `liveChargesExecuted: false`; no payment provider call ships in this slice.

## 1b. Current state (evidence)

| Claim | Evidence | Date |
|---|---|---|
| 19 catalogue items exist with prices, funnel roles, tiers, statuses | `data/funnel-catalog.json`, read in full; count verified by enumeration | 2026-12-08 |
| Core $47 product is `proposed_new`; contents defined only as a deliverables list of 8 bullets in the catalogue | `data/funnel-catalog.json` item `agentic-income-secrets` | 2026-12-08 |
| The 6 streams already have full structured content (mechanism, architecture, 5 workflow steps, labeled illustrative economics, 3 failure modes, 4-point human-gate checklist each) | `lib/secrets-playbook.ts`, `SECRETS_PLAYBOOK.chapters` | 2026-12-08 |
| Bump ($17), OTO 1 ($147), downsell ($79) bundles have `includedItemIds` and deliverable lists in the catalogue | `data/funnel-catalog.json` items `secrets-sprint-workbook`, `secrets-operating-suite`, `secrets-builder-essentials` | 2026-12-08 |
| Checkout state machine exists: order bump, addon toggle, OTO 1 accept/decline, downsell shown only after decline, continuity toggle, sprint interest; bundle supersession and savings math implemented | `lib/checkout-adapter.ts` (`normalizeFunnelState`, `decideOto1`, `decideDownsell`, `computeOrderSummary`) | 2026-12-08 |
| Order state persists as a base64url token in sessionStorage key `agenticincome_funnel_order_v1` and in the `?order=` URL param; step navigation is `router.push` with the encoded token | `components/FunnelFlowClient.tsx` lines 24-97, 125-129; `components/FunnelUpgradeClient.tsx` line 92 | 2026-12-08 |
| No live billing: manifest hardcodes `providerStatus: 'ready_to_connect'`, `liveChargesExecuted: false`; Polar bindings resolve `for_sale` / `checkout_gated` / `staged_for_polar_upload` from `products/catalog.json` | `lib/checkout-adapter.ts` `buildCheckoutManifest` | 2026-12-08 |
| Funnel order state has no field for the buyer's chosen stream; conditional offer logic keyed on stream is therefore impossible today | `lib/checkout-adapter.ts` `FunnelOrderState` type (7 fields, no stream field) | 2026-12-08 |
| No decision logic maps buyer state to a recommended next purchase; `getFunnelItemsByRole` / `getSkillAddons` are flat filters | `lib/funnel-catalog.ts` | 2026-12-08 |
| 2 catalogue items conflict with the ladder: `blueprint` ($67) has `funnelRole: core_offer`, and `agent-team-pro` ($129) is `core_offer` at tier 3 while being checkout-gated until payload assembly | `data/funnel-catalog.json` items `blueprint`, `agent-team-pro` | 2026-12-08 |
| One catalogue item serves no stream in the playbook: `vibe-os-pack` ($24, audio/music) appears in no chapter's `recommendedAddons` | `data/funnel-catalog.json` + all six `recommendedAddons` arrays in `lib/secrets-playbook.ts` | 2026-12-08 |
| Quality gates exist as one script: `merge:gate` = lint + test + type-check + links:check:static + verify:public + build | `package.json` scripts | 2026-12-08 |
| 49 test files exist, including `tests/funnel-routes.test.mjs`, `tests/funnel-catalog.test.mjs`, `tests/checkout-adapter.test.mjs`, `tests/secrets-playbook.test.mjs`, `tests/polar-buy-path.test.mjs`, `tests/public-economics.test.mjs` | glob of `tests/*.test.mjs` | 2026-12-08 |
| Fulfillment route is `robots: noindex` and renders paid-content previews to anyone holding the URL (no license gate) | `app/funnel/fulfillment/page.tsx` | 2026-12-08 |

## 2. Buyer segments (max 3)

**Segment A: The harness-equipped solo builder.** Runs Claude Code, Codex, OpenCode or Cursor daily; has shipping skill; has zero productized income offer. **Trigger that makes them buy:** they need to convert a capability into a first paying customer inside a bounded sprint (the playbook's Stream 01/02 time-to-first-dollar framing), and they will pay $47 plus a $17 bump for a scored selector and a 14-day plan instead of improvising. Primary entry: `/secrets` from the free Starter Kit or the MIT skill repo README.

**Segment B: The operating publisher or creator.** Already publishes content, comparisons, or a niche site with some traffic. **Trigger that makes them buy:** partner-term drift, dead links, and unverified commissions are actively costing them recurring revenue; they pay $29 (Affiliate Ops), $47 (Stream Pack 01), and $19/mo (Private Intel) to protect and extend an existing Stream 03/05 operation. Primary entry: `/catalog` or Stream 03 chapter content.

**Segment C: The small product team or agency.** 1 to 5 people delivering client work with AI tooling. **Trigger that makes them buy:** a repeated client workflow needs to become a governed, packaged, repeatable offer; they buy the $99 ABOS bundle or the $147 suite for governance packs (Claims Guard, Business Intelligence, Design Contract, Weekly Rhythm) plus the Blueprint operating desk. Primary entry: `/offers` and the Implementation Sprint apex path.

**Segment this funnel explicitly does not serve:** anyone seeking income without building or delivering a customer artifact: passive-income seekers, "AI prints money on autopilot" buyers, and people who will not touch a code editor or a publishing surface. This is stated in the catalogue's own `skipIf` copy for the core offer and must stay in every sales surface. Secondary exclusion: buyers who need downloads today of `agent-team-pro`, which stays checkout-gated until its v1.0 payload ships (its own `skipIf` copy says so).

## 3. Value ladder

Every rung: promise, exact deliverables, time-to-first-value (TTFV), upgrade trigger, own vs rent. Deliverable lists below come from `data/funnel-catalog.json` and `lib/secrets-playbook.ts` `PROPOSED_DELIVERABLE_SPECS`; nothing here is invented.

### Rung 0: Free (two items)

1. **Income Flywheel Starter Kit** ($0, built). Promise: one complete income loop in 30 minutes. Deliverables: first-loop Markdown playbook delivered on-site; recurring-payer shortlist criteria and disclosure placement guide; comparison-page outline with an explicit non-affiliate slot; workflow-specific email capture checklist; 30-minute execution sprint sheet (5 artifacts). TTFV: 30 minutes. Upgrade trigger: the buyer completes the loop and wants all six streams mapped before committing hours. Owns everything (a file, free).
2. **Agentic Income Skills & Quote Desk** ($0, MIT, built). Promise: inspectable open source instead of a sales pitch. Deliverables: `income-system.v1` JSON schema and validation CLI; self-contained Node.js quote-desk qualification and drafting runtime; one reference Outcome Pack example; a scaffolding command for an owned local copy (4 artifacts). TTFV: same session. Upgrade trigger: the builder wants step-by-step commercial playbooks across all six stream models rather than raw schemas. Owns everything (MIT).

### Rung 1a: $17 order bump (First-Dollar Sprint & Stream Selector Workbook, proposed)

Promise: execute one stream instead of reading passively. Deliverables: (1) weighted 6-stream selection rubric, 4 criteria with fixed weights, score 1 to 5 each, tie-breaker rule included; (2) day-by-day 14-day launch sprint plan in 5 phase blocks (Days 1-2 selection and contract, 3-5 artifact build, 6-7 human gates and claims audit, 8-10 offer surface and fail-closed checkout, 11-14 outreach and review); (3) pre-launch human-gate signoff sheet, 4 items; (4) one exportable artifact template, `stream-scorecard.md`. TTFV: the scored selector completes in under 30 minutes. Upgrade trigger: none downward; this is bought at checkout beside the core. Owns the workbook files.

### Rung 1b: $47 core (Agentic Income Secrets: 6-Stream Playbook, proposed; full spec in section 4)

Promise: the complete field manual for six distinct agentic income streams with explicit human gates and labeled illustrative economics. Deliverables: 6 stream modules (front matter plus 6 chapters, each with 11 defined fields); interactive web reader; downloadable Markdown and JSON fulfillment bundle; per-stream recommended add-on links into the decision table (section 5). TTFV: the reader's stream comparison and selector preview inside the first session; first customer artifact guided by Stream 01/02 in 7 to 30 days per the module's own time-to-first-dollar fields. Upgrade trigger: buyer selects a stream and hits its build gate (scope contract for Stream 01, packaging and checksums for Stream 02, partner verification for Stream 03, spend caps for Stream 04, first issue for Stream 05, clean-room release for Stream 06). Owns the delivered Markdown/JSON files; the web reader is an access layer the files do not depend on.

### Rung 2a: $79 OTO 1 downsell (Secrets Builder Essentials, proposed)

Promise: the playbook plus the pre-publish claim gate, without the full operating desk. Deliverables: the $47 playbook (6 modules, reader, exports) plus the Claims Guard Pack ($39 standalone: five-gate `SKILL.md` audit spec, regulated-claim and income-promise detection checklist, FTC 16 CFR Part 255 and EU inline disclosure pattern blocks, versioned manifest and PRODUCT.md scope contract) = $86 of standalone value, sold for $79, savings $7. TTFV: Claims Guard runs on their first offer page the same day. Upgrade trigger: the buyer starts needing client-facing governance beyond copy (decision logs, design tokens, cadence), which points at the ABOS bundle or the suite. Owns both sets of files.

### Rung 2b: $147 OTO 1 upsell (Secrets Complete Operating Suite, proposed)

Promise: one install of the whole operating stack, no duplicate purchases. Deliverables (6 items, automatic dedup of overlapping standalone picks): the $47 playbook; the $67 Blueprint (7 files: README with 60-minute install and SHA-256 verification, operating-desk architecture, coding-tool comparison matrix, 12-row recurring-payer CSV, offer and waitlist ladder with schema, Polar fulfillment checklist, MANIFEST.json with digests); the $99 ABOS 4-pack bundle (Claims Guard, Business Intelligence, Design Contract, Weekly Rhythm, unified `registry.json`); the $29 Pathfinder pack (8-step route and offer framing, architecture route matrix with rejected-alternative logging, 7-day proof plan template, refusal rules); the $29 Affiliate Ops pack (`affiliate-audit` + `affiliate-ops` skills, T0-T3 human-submission boundary, verified program catalog JSON, network-grouped packet generator). Standalone sum $271; suite price $147; computed savings $124 (the adapter already computes this via `standaloneIncludedSumCents`, which correctly excludes Claims Guard as a nested child of the ABOS bundle). TTFV: the Blueprint's 60-minute install sequence. Upgrade trigger (from suite): continuity (section below) and the apex sprint. Owns every included artifact.

### Rung 3: $19/mo continuity (Private Intel Monthly Briefing, built)

Promise: someone else re-audits vendor pricing pages and partner terms every month so the buyer's comparisons and links do not rot. Deliverables per month: dated `YYYY-MM-BRIEF.md` research report; verified commission-rate and cookie-window change table; three researched comparison opportunities with buyer-intent notes; async subscriber Q&A review window. TTFV: first issue on subscription. Upgrade trigger: a recurring comparison opportunity worth a scoped build points at the apex. **Rented:** access to each month's issue while subscribed; cancellation is a stated one-click portal flow with 30-day first-month refund terms (per the item's own human-gate checklist). Placement: offered at the upgrade step, default off; auto-recommended when the buyer's state is Stream 03 or Stream 05 (section 5).

### Apex: Scoped proposal (Revenue System Implementation Sprint, built)

Promise: a verified offer and conversion surface implemented in the buyer's own repository on an isolated branch, in 10 milestone-gated days. Deliverables: workflow and unit-economics scope brief (Days 1-2); page design, inline disclosure, and claim-audit contract (Days 3-4); isolated-branch implementation (Days 5-8); verified Vercel preview, test suite, and operating handoff (Days 9-10). TTFV: first milestone at Day 2. Upgrade trigger: none; this is the top. Buyer owns their repository artifacts per the handoff; the engagement itself is a service, not a file. In the funnel it is captured through the existing `sprintInterest` flag on the fulfillment step (scoped proposal, no fixed price in the catalogue; priceLabel `Scoped proposal`).

## 4. Core product spec: the $47 playbook, module by module

The product is one interactive reader plus one downloadable bundle. Content is authored and stored as structured data in `lib/secrets-playbook.ts` (source of truth for every field below) and rendered by the fulfillment client. A writer produces the buyer-facing copy strictly from these structures; no further product decisions are needed to write it.

**Front matter (before module 01):**

- Hook and Epiphany Bridge: hook, backstory, epiphany, new opportunity (4 fields, verbatim from the source).
- Operating principles: 4 numbered principles (principal ownership, human-gated money and claims, illustrative arithmetic over promises, asset reuse compounds across tiers).
- A reading guide: one paragraph pointing at the stream selector preview and the bump workbook.

**Each of the 6 modules carries the same fixed 11-field structure** (matching `IncomeStreamChapter`): number and title, subtitle, time-to-first-dollar, maintenance floor, typical price band, mechanism, architecture (input / agent work / human gate / customer output), 5-step execution workflow, labeled illustrative scenario economics (label, assumptions list, monthly gross, direct costs, founder hours, breakeven note, all explicitly labeled "not an earnings guarantee"), 3 failure modes, 4-point human-gate checklist, and a recommended add-ons line wired into the section 5 decision table.

**Back matter:** cross-stream comparison table (the 6 streams against time-to-first-dollar, maintenance floor, price band), the disclosure block (all financial examples are labeled illustrative scenarios with named unit assumptions), and the pointer to the decision table for next purchases.

### Module 01: Productized Agent Services & Scoped Sprints

- **Buyer outcome:** a working, preview-verified deliverable in a client's repository from a fixed-scope 10-day sprint, priced $750 to $4,500 per sprint (illustrative B2B range, as labeled in source).
- **Mechanism:** package one recurring, trust-sensitive workflow (quote desk, landing-page audit, comparison build) into a fixed-duration sprint on an isolated git branch; AI does reconnaissance, test scaffolding, and first drafts; a human-reviewed Vercel preview and handoff runbook ship.
- **Artifacts shipped in this module:** the 5-step workflow (pain-point selection; written scope contract with out-of-scope list and acceptance checks; quote-desk intake and drafting via the MIT schema; isolated-branch build with type-check, link-check, Claims Guard); the architecture table; the labeled scenario economics block (2 sprints at $1,500, $120/mo tooling, 28-36 founder hours, zero-pipeline start reality stated); the 4-point gate checklist; 3 failure modes; TTFV 7 to 21 days.
- **Human gate:** principal approves scope boundaries, invoice milestones, security review, and live preview signoff; client owns domains, repos, analytics, and payment accounts from day one.
- **Failure mode taught:** open-ended retainers drifting into uncompensated consulting; automated pushes to client production without human review; quoting speed or revenue outcomes instead of verifiable repository deliverables.
- **Linked add-ons:** Pathfinder, Web & App Studio Kit, Claims Guard.

### Module 02: Self-Serve Digital Toolkits & Skill Packages

- **Buyer outcome:** a checksummed, versioned digital pack live for sale through a fail-closed merchant of record within 14 to 30 days.
- **Mechanism:** extract a solved internal workflow into portable skill files (SKILL.md, JSON schemas, verification scripts, worked examples); sell as versioned bundles with SHA-256 manifests via Polar.sh file delivery.
- **Artifacts shipped:** the 5-step workflow (pick a wire-cleanly-painful workflow; package with zero hidden daemons; generate MANIFEST.json with byte counts and digests; wire fail-closed checkout that refuses live charges until status, product ID, and release flag align; pair the $47 core with the $17 bump and $79-$147 tiers); labeled economics (1,200 visitors, 18 orders, ~$62 AOV, Polar ~4% + $0.40, cold traffic converts near 0% without proof); 4-point gate checklist; 3 failure modes.
- **Human gate:** principal verifies every promised file exists on disk, tests checkout in sandbox, then flips catalog status to for sale; refund policy and non-legal-advice boundaries above the buy button.
- **Failure mode taught:** promising files missing from the delivered archive; shipping unvetted income promises that trigger merchant compliance holds; double-charging bundle overlap.
- **Linked add-ons:** Claims Guard, ABOS bundle, Funnel Architecture pack.

### Module 03: Evidence-First Comparison & Recurring Partner Systems

- **Buyer outcome:** inspectable buyer comparison guides ranking on firsthand test notes with verified recurring partner links and inline disclosures, first revenue in 30 to 90 days.
- **Mechanism:** frontier model providers rarely pay referral commissions, so rank buyers' real combinations (video, voice, automation, funnel tools that do pay recurring); always evaluate the strongest non-affiliate or open-source option with equal rigor.
- **Artifacts shipped:** the 5-step workflow (pick a category used in real work; structured evaluation of 3+ tools with dated pricing URLs and logged failure cases; prominent non-affiliate option; `affiliate-audit` matching against active programs with closed-program exclusions; one plain-language FTC/EU disclosure above the first partner link plus monthly term-drift tracking); labeled economics (12 pages, 4,000 readers after 4-6 months of indexing, 8% monthly churn, zero revenue months 1-2); 4-point gate checklist; 3 failure modes.
- **Human gate:** publisher personally tests every recommended tool, accepts network terms, completes tax forms, and approves live link PRs; every priced row cites an official vendor URL and an as-of date.
- **Failure mode taught:** stale prices and dead programs; recommending by payout size; automated submission of applications or acceptance of legal terms.
- **Linked add-ons:** Affiliate Ops, Stream Pack 01, Claims Guard, Private Intel.

### Module 04: Agent-Callable MCP & Metered Endpoint Products

- **Buyer outcome:** a read-only public `/api/mcp` discovery surface plus a strictly capped metered endpoint (x402 per-request at $0.01-$0.50, or MPP capped session at $5-$25), live in 21 to 45 days.
- **Mechanism:** expose verified datasets, compliance audits, or scoring tools over MCP and HTTP; discovery stays read-only; metered execution runs through the settlement admission rules from `lib/income-graph/settlement.ts`: stablecoin settlement (USDC/EURC on Base, Solana, or Tempo), recorded facilitator and network costs, an irreversible HumanGate spend cap.
- **Artifacts shipped:** the 5-step workflow (read-only discovery; paid computation isolated on separate metered endpoints, never per-downloadable-file; settlement metadata with logged Cost nodes; HumanGate enforcing non-zero daily/monthly `spendCap` no client wallet drains unattended; a human fiat alternative at the same price until machine settlement is attested); labeled economics (25 teams x 400 calls at $0.05, $0.004/call direct cost); 4-point gate checklist; 3 failure modes.
- **Human gate:** only a human principal raises spend caps or enables live settlement; public `/api/mcp` untouched; activation waits for attested fiat verification.
- **Failure mode taught:** uncapped agent wallets and self-raised caps; misclassifying downloadable files as machine-payment meters; coupling paid mutations into the public read-only endpoint.
- **Linked add-ons:** MCP Monetization pack, Claims Guard, ABOS bundle.

### Module 05: Niche Research Briefs & Paid Registry Continuity

- **Buyer outcome:** a monthly dated intelligence briefing subscribers pay $15 to $49/mo for, live in 14 to 30 days, maintained inside a 4-6 hour monthly ceiling.
- **Mechanism:** consolidate primary-source re-audits (30+ vendor pricing pages, partner terms) into a crisp monthly `YYYY-MM-BRIEF.md` with structured diffs against last month's snapshot, plus a bounded async Q&A.
- **Artifacts shipped:** the 5-step workflow (pick a fast-moving vertical; publish one inspectable sample brief with date stamps, primary URLs, three concrete opportunities; track structured 30-day diffs, never generic commentary; deliver via Polar recurring with instant self-serve cancellation and clear first-month refund; feed anonymized Q&A back into the roadmap); labeled economics (40 subscribers at $19, ~5% churn, ~$46 processing); 4-point gate checklist; 3 failure modes.
- **Human gate:** editor personally verifies every cited URL and term change and approves the issue; no predictive market claims or forward-looking expiry promises; Q&A stays bounded.
- **Failure mode taught:** summary fluff without primary-source URLs; over-promising weekly calls or custom research; dark-pattern cancellation flows.
- **Linked add-ons:** Affiliate Ops, Claims Guard, Private Intel.

### Module 06: Deployable Vertical Web Templates & Micro-Workflow Licensing

- **Buyer outcome:** a production-tested, clean-room-sanitized Next.js vertical template licensed per organization at $49 to $199, extracted from a pattern already proved in production.
- **Mechanism:** strip private branding, keys, and customer data from a working app; package the clean architecture with design tokens, accessibility checks, and a single-organization commercial license; link to Stream 01 sprints for buyers wanting custom installation.
- **Artifacts shipped:** the 5-step workflow (select a proven pattern, never build a template from scratch; strip secrets and replace with `.env.example` and synthetic seed data; include DESIGN.md token sheet and type-check/lint gates; write the license distinguishing deployment from redistribution; link to Implementation Sprints); labeled economics (10 licenses at $79, 15% sprint-inquiry rate); 4-point gate checklist; 3 failure modes.
- **Human gate:** author audits clean-room license boundaries, runs the secret scanner, passes 390px/768px/1440px viewport checks, and approves the release tag.
- **Failure mode taught:** leaking local paths or `.env` secrets; shipping broken TypeScript or mobile overflow; ambiguous licensing.
- **Linked add-ons:** Web & App Studio Kit, Funnel Architecture pack, ABOS bundle.

**Writer constraints (apply to all modules):** every financial number stays inside its labeled illustrative block; no income guarantees anywhere; the disclosure block renders on the sales page and in the exported Markdown; the reader and the download bundle carry identical content.

## 5. Upsell and add-on logic

### 5a. Disposition of all 19 catalogue items

Dispositions: **primary** (default recommendation on the main path), **conditional** (shown only when buyer state matches), **not sold in this funnel** (available on `/catalog` or a sister property, never surfaced in the funnel flow). The decision state persisted for this logic is `selectedStreamId` plus the existing order state.

| # | Item | Price | Current role | Disposition | Sold to whom / trigger |
|---|---|---|---|---|---|
| 1 | starter-kit | Free | lead_magnet | primary | Everyone at entry; deliver on-site |
| 2 | agentic-income-skills-core | Free (MIT) | lead_magnet | primary | Technical builders; linked from `/secrets` proof section |
| 3 | agentic-income-secrets | $47 | core_offer | primary | The core; every funnel path starts here |
| 4 | secrets-sprint-workbook | $17 | order_bump | primary | Presented at checkout beside the core; highest-fit for Segment A |
| 5 | claims-guard-pack | $39 | skill_addon | conditional | Any buyer about to publish an offer page, comparison, or template; superseded by ABOS bundle and suite |
| 6 | abos-pack-bundle | $99 | skill_addon | conditional | Segment C or any buyer needing governance beyond copy; superseded by the suite |
| 7 | pathfinder-skill-addon | $29 | skill_addon | conditional | Stream 01 chosen, or any buyer without a proven offer yet |
| 8 | web-studio-skill-addon | $49 | skill_addon | conditional | Stream 01 or 06 chosen |
| 9 | affiliate-ops-skill-addon | $29 | skill_addon | conditional | Stream 03 chosen |
| 10 | vibe-os-pack | $24 | skill_addon | **not sold in this funnel** | Serves audio/music creators; appears in no stream's `recommendedAddons`; keep on `/catalog` only |
| 11 | stream-pack-01-affiliate | $47 | skill_addon | conditional | Stream 03 deep-dive (multi-post editorial template) |
| 12 | mcp-monetization-skill-pack | $39 | skill_addon | conditional | Stream 04 chosen (proposed build; spec ships in fulfillment) |
| 13 | funnel-architecture-skill-pack | $39 | skill_addon | conditional | Stream 02 or 06 chosen, or any buyer building their own funnel |
| 14 | blueprint | $67 | core_offer | conditional | Buyers who want the operating desk without governance packs; bundled in the suite |
| 15 | secrets-operating-suite | $147 | oto_upsell | primary | Presented at the upgrade step to every core buyer |
| 16 | secrets-builder-essentials | $79 | oto_downsell | primary | Shown once, only after an explicit OTO 1 decline |
| 17 | agent-team-pro | $129 | core_offer | **not sold in this funnel** | Checkout-gated until v1.0 payload assembly; its own copy says buyers needing downloads today must skip. Revisit when the payload ships |
| 18 | private-intel | $19/mo | continuity | primary at the upgrade step, **auto-recommended** when stream is 03 or 05 | Operating publishers with a live comparison or research cadence |
| 19 | implementation-sprint | Scoped | apex_service | conditional | Surfaced as the `sprintInterest` flag on fulfillment for Segments B and C |

Count check: 19 rows, 19 items, no item unmapped.

### 5b. Price-role contradictions to fix in this slice

1. **`blueprint` ($67) carries `funnelRole: core_offer`.** A second "core" beside the $47 playbook makes the ladder ambiguous. Reclassify to `skill_addon` (tier 2 stays). Its page copy already says "alongside Agentic Income Secrets."
2. **`agent-team-pro` ($129) carries `funnelRole: core_offer` at tier 3 while being checkout-gated.** It cannot be sold; a role that says "core offer" for an unpurchasable item is a contradiction. Reclassify disposition to not-sold-in-funnel in the decision table; role reclassification (or removal from the funnel catalogue) is an open decision (section 9).
3. **`stream-pack-01-affiliate` costs the same $47 as the core playbook.** A same-price add-on reads as a competing core. Either reprice it in a later slice or position it explicitly as "the Stream 03 expansion pack" in copy; no price change is in scope for this slice.
4. **`secrets-builder-essentials` saves only $7.** The savings framing is weak; copy must sell the Claims Guard capability, not the discount. No bundle change in scope.

### 5c. Decision table: buyer state to recommended next purchase

State inputs: chosen stream (`selectedStreamId`, from the workbook selector or a stream module's selection action; null until chosen), skill level (new builder / operating publisher / team), tooling flags (publishes content, builds endpoints, runs client work). Output: exactly one primary recommendation plus at most two conditional offers, rendered at the upgrade and fulfillment steps.

| Buyer state | Primary next purchase | Conditional offers |
|---|---|---|
| Stream null, new builder | $17 bump at checkout; $147 suite at upgrade | Claims Guard ($39) if they state they are about to publish |
| Stream 01 (services) | $147 suite (Pathfinder + Studio Kit inside) | Implementation Sprint flag; Blueprint standalone ($67) if they declined the suite |
| Stream 02 (digital packs) | Funnel Architecture pack ($39), then $147 suite | Claims Guard ($39); Blueprint ($67) |
| Stream 03 (partner systems) | Affiliate Ops ($29) + Stream Pack 01 ($47) | Private Intel ($19/mo, auto-recommended); Claims Guard ($39) |
| Stream 04 (MCP endpoints) | MCP Monetization pack ($39) | ABOS bundle ($99); Claims Guard ($39) |
| Stream 05 (research briefs) | Private Intel ($19/mo) | Affiliate Ops ($29); Claims Guard ($39) |
| Stream 06 (vertical templates) | Web & App Studio Kit ($49) | Funnel Architecture pack ($39); ABOS bundle ($99) |
| Any stream, team skill level | $147 suite | Implementation Sprint flag |
| Declined OTO 1 | $79 downsell (shown once) | After downsell decline: Private Intel ($19/mo) once, then fulfillment |
| Publishing live comparisons, any stream | Private Intel ($19/mo) | Affiliate Ops ($29) |

Rule: a bundle recommendation always supersedes its own included standalone items in the UI (the adapter's supersession already zeroes them in the summary); a declined offer is never re-shown in the same session state.

## 6. Self-service flows

The implemented flow is: `/secrets` (entry) → `/funnel` (offer config: bump, addons) → `/funnel/upgrade?order=<token>` (OTO 1, downsell, continuity, sprint flag) → `/funnel/fulfillment?order=<token>` (manifest, reader, exports, Polar bindings). The "checkout handoff" is today the internal transition to `/funnel/upgrade` (`trackClientEvent('checkout_click')` then `router.push`); there is no external payment call. When billing connects later, that same transition point becomes the provider handoff; this slice changes nothing about that contract except the state it carries.

**State each step must persist** (the `FunnelOrderState` token, base64url, in sessionStorage `agenticincome_funnel_order_v1` and in the `?order=` param): `coreId` (fixed `agentic-income-secrets`), `includeOrderBump`, `addonIds[]` (validated against skill_addon ids, deduped), `oto1Decision` (`pending|accepted|declined`), `downsellDecision` (`not_shown|pending|accepted|declined`, forced `not_shown` unless OTO 1 was declined), `includeContinuity`, `sprintInterest`. **New in this slice:** `selectedStreamId` (`IncomeStreamId | null`, default null), persisted in the same token and carried by the same encoder so the section 5 decision table can key on it.

**Step-by-step with required behavior:**

1. **Entry (`/secrets`, `/funnel` landing):** no state required. `/funnel` with `?addons=<ids>` presets them; `?order=<token>` decodes and takes precedence; else sessionStorage; else default. Selection of a stream module on `/secrets` or in the reader writes `selectedStreamId` into the token.
2. **Bump (`/funnel`):** one checkbox, default off; toggling recomputes the summary (base $47, with bump $64). Nothing about the bump alters later steps except the line item.
3. **Checkout handoff (`/funnel` → `/funnel/upgrade`):** the click encodes current state and pushes `/funnel/upgrade?order=<token>`; the event `checkout_click` fires with item counts. Required copy on both steps: checkout is ready-to-connect, no live charge occurs, and no card is requested in this slice.
4. **Upgrade (`/funnel/upgrade`):** OTO 1 accept/decline. Accept → downsell becomes `not_shown`, included items superseded, savings $124 computed. Decline → downsell shown once, as `pending`. Downsell accept/decline is recorded; after a downsell decline, continuity is presented once with the section 5 recommendation for the buyer's stream. Continuity default off; toggle recomputes `formattedMonthlyRecurring` ($19/mo when on). Sprint flag persists independently.
5. **Fulfillment (`/funnel/fulfillment`):** renders the manifest (line items, superseded ids, savings, `unlockedDeliverableIds` with nested expansion), Polar bindings with gate status, the playbook reader, and the Markdown/JSON export. `unlockedDeliverableIds` for a $47-only order is exactly `['agentic-income-secrets']`; for the suite it is the 6-item expanded set (playbook, blueprint, abos bundle, claims guard, pathfinder, affiliate ops).
6. **Continuity:** selected at the upgrade step (and re-recommended on fulfillment when stream is 03/05); the summary separates one-time subtotal from monthly recurring; a future billing slice owns actual subscription creation.

**Decline, back-button, refresh, repeat:**

- **Decline at any step** never blocks progress: OTO 1 decline → downsell once; downsell decline → continuity once; continuity decline → fulfillment with the owned set. No step traps the buyer.
- **Back-button:** each step's URL carries the full token, so browser-back restores that step's recorded state; the in-memory `overrideState` loses to the URL param on remount (documented precedence: URL param > sessionStorage > default).
- **Refresh:** the `useSyncExternalStore` rehydration from sessionStorage restores selections; a token in the URL overrides storage; a corrupted or oversized token (over 4096 chars, or non-base64url) decodes to the default state rather than erroring (existing behavior, keep it).
- **Repeat purchase:** `normalizeFunnelState` dedupes addons; supersession prevents double-charging bundle overlap (Claims Guard under ABOS, all overlap under OTO 1). Since no charge occurs in this slice, "repeat purchase" reduces to re-entering the flow with a prior token, which must render the prior selections intact. Post-billing repeat-purchase suppression and license-gated re-download require order records that do not exist yet and are out of scope (section 8, and open decision 2).

## 7. Acceptance criteria

Verification commands run from the worktree root. "Test" below means the relevant `node --test` file via `pnpm test` (the `test` script already globs `tests/*.test.mjs`).

1. `pnpm merge:gate` (lint + test + type-check + links:check:static + verify:public + build) exits 0 on the worktree branch.
2. `pnpm build` output includes compiled routes for `/secrets`, `/funnel`, `/funnel/upgrade`, `/funnel/fulfillment`, `/catalog` (verified by build manifest inspection or the existing `tests/funnel-routes.test.mjs` asserting these page modules exist).
3. A new test iterates `getFunnelCatalog()` and asserts all 19 ids have a disposition entry (primary / conditional / not_sold_in_funnel) in the decision-table data file; exit fails on any missing or unknown id.
4. A new test asserts `renderSecretsMarkdown()` contains exactly 6 `## Stream ` headings, the phrase labeling economics as illustrative, and 4 `### Human-Gate Checklist` checkbox items per chapter (24 total checkboxes across the 6 modules).
5. `tests/checkout-adapter.test.mjs` passes with the invariant: `downsellDecision` is `not_shown` unless `oto1Decision === 'declined'`.
6. A test asserts accepting OTO 1 yields `bundleSavingsCents === 12400` (124) and zero-charge supersession of all 5 overlapping standalone ids; accepting the downsell yields `bundleSavingsCents === 700` (7).
7. A test asserts selecting both `abos-pack-bundle` and `claims-guard-pack` as addons supersedes Claims Guard under the bundle with its price moved into `bundleSavingsCents`.
8. A test asserts order totals: core only $47; core + bump $64; core + bump + Private Intel shows `formattedMonthlyRecurring === '$19/mo'`.
9. `encodeFunnelState` / `decodeFunnelState` round-trips `selectedStreamId` (including null) and drops invalid stream ids during `normalizeFunnelState`.
10. A component or route-level test renders `/funnel/upgrade?order=<accepted-suite-token>` and asserts the downsell block is absent; rendering with a declined-OTO 1 token asserts the downsell block is present.
11. A fulfillment-level test asserts `unlockedDeliverableIds` for a $47-only order is exactly `['agentic-income-secrets']`, and for an accepted OTO 1 order is the 6-item expanded set.
12. `buildCheckoutManifest(state)` output asserts `providerStatus === 'ready_to_connect'` and `liveChargesExecuted === false` for every disposition state covered in tests (existing behavior must not regress).
13. A copy-claims test greps the funnel page sources (`app/secrets`, `app/funnel/**`) for a banned-phrase list (at minimum: "guaranteed income", "passive income on autopilot", "risk-free", "get rich", "no work required") and exits 0 only when zero matches.
14. A copy-claims test asserts every rendered financial figure on funnel pages sits inside a block containing the label "illustrative" (string-level check over the module's economics rendering).
15. `pnpm links:check:static` exits 0 (no broken internal links introduced by new copy).
16. `pnpm verify:public` exits 0 (public-surface contract intact).
17. Every catalogue `priceLabel` equals `formatCents(priceCents, interval)` output, with exactly three allowed exceptions (`starter-kit` "Free", `agentic-income-skills-core` "Free (MIT)", `implementation-sprint` "Scoped proposal"), enforced by a test.
18. The `/funnel` and `/funnel/fulfillment` rendered copy contains an explicit no-live-billing statement (assert a fixed string such as "no live charge occurs" is present in the page source or rendered output test).
19. The two not-sold-in-funnel items (`vibe-os-pack`, `agent-team-pro`) do not appear in any funnel-step conditional offer list in the decision-table data (test assertion), and remain reachable on `/catalog` (link check).

## 8. Out of scope for this slice

- Live billing: any Polar.sh or Stripe activation, API keys, webhooks, real charges, subscription creation, refunds, or tax handling. The adapter stays `ready_to_connect`.
- Post-purchase identity: license keys, email delivery, order records, account walls, repeat-purchase suppression across sessions, license-gated re-download of the fulfillment desk.
- Writing long-form prose beyond rendering the existing structured module content and the connective copy the criteria require; expanding chapters with new material is a content slice.
- Building the proposed packs' payloads beyond what `PROPOSED_DELIVERABLE_SPECS` already ships in fulfillment (`mcp-monetization-skill-pack`, `funnel-architecture-skill-pack` remain spec-in-fulfillment).
- `agent-team-pro` payload assembly and un-gating.
- Repricing any item, including `stream-pack-01-affiliate` and the $7 downsell savings (section 5b flags them; changes are later decisions).
- Affiliate/partner program applications, blog content, SEO work, paid traffic, and any analytics beyond the existing `trackClientEvent` events.
- New routes beyond the five existing ones; redesign of `/catalog`.
- Production promotion, domain changes, or deployment of this branch to production (Vercel preview only, per the repo contract).

## 9. Open decisions for the founder (max 5, each with a recommended default)

1. **`blueprint` role reclassification.** Reclassify `funnelRole` from `core_offer` to `skill_addon` so the ladder has one core. **Default: reclassify** in this slice.
2. **`agent-team-pro` in-funnel sale.** It is checkout-gated until payload assembly. **Default: not sold in this funnel**; restore to the decision table as a conditional tier-3 offer when v1.0 ships.
3. **Re-download after the session ends.** The fulfillment desk is sessionStorage- and URL-token-based today; a buyer who closes the tab loses the paid reader until billing/email delivery exists. **Default: the exported Markdown/JSON bundle is the durable artifact, stated explicitly in fulfillment copy; email delivery and license keys are deferred to the billing slice.**
4. **Continuity default state.** Off-by-default with auto-recommendation for Stream 03/05 keeps the no-dark-pattern contract. **Default: off, auto-recommended per section 5c.**
5. **Fulfillment route access before billing.** Anyone with the URL can read paid module content pre-launch. **Default: acceptable for this slice** (route is noindex, no billing exists, no live traffic promise); revisit with the billing slice.

## 10. Lanes

No two lanes write the same file. All lanes validate with the repo's `pnpm merge:gate` subset plus their named test files.

| Lane | Owner | Write paths | Validation | Depends on |
|---|---|---|---|---|
| L1: Offer-decision logic | catalog lane owner | `data/funnel-catalog.json` (role fix for `blueprint`), new `lib/offer-decision.ts` (dispositions + decision table data), new `tests/offer-decision.test.mjs`, `tests/funnel-catalog.test.mjs` additions | criteria 3, 6, 7, 17, 19 | none |
| L2: Flow state and routes | funnel flow lane owner | `lib/checkout-adapter.ts` (`selectedStreamId`), `components/FunnelFlowClient.tsx`, `components/FunnelUpgradeClient.tsx`, `components/FunnelFulfillmentClient.tsx`, `app/funnel/**`, `app/secrets/page.tsx` (stream selection wiring), `tests/checkout-adapter.test.mjs`, new `tests/funnel-state-stream.test.mjs` | criteria 1, 2, 5, 8, 9, 10, 11, 12, 18 | L1's decision-table data (consume via import; coordinate the data-file name only) |
| L3: Copy and claims harness | copy lane owner | new `tests/copy-claims.test.mjs` (banned phrases, illustrative labels, priceLabel parity), funnel copy edits inside `app/funnel/**` and `app/secrets/page.tsx` **only where L2 does not touch the same hunks; if overlap arises, L3 owns all funnel copy files and L2 drops them** | criteria 4, 13, 14, 15, 16 | L2's rendered structure for string assertions |

The L2/L3 copy overlap is resolved by contract, not by luck: L2 writes structure and state wiring; L3 writes copy strings. If both need the same hunk, L3 yields to L2 and re-checks strings after L2 lands.

## 11. Stop condition

Work stops when: every numbered criterion in section 7 passes with its named command on the worktree branch; `pnpm merge:gate` exits 0; all three lanes have landed their files with no unresolved path overlap in the lane ledger; and the PRD's two problems are verifiably closed (a buyer can name what each rung buys from rendered pages, and every catalogue item has an enforced disposition). Not when time runs out, and not when tests pass but copy criteria remain unmet.

## 12. Risks

- **Claims drift.** The illustrative economics are the product's most quoted content; any rewrite that drops the "illustrative, not a guarantee" label is a compliance and trust defect. Mitigation: criteria 13 and 14 are automated.
- **Downsell weakness.** A $7 saving invites mockery; positioning must lead with the Claims Guard capability (section 5b.4). Mitigation: copy criterion 13's list plus review in L3.
- **State migration.** Adding `selectedStreamId` to the token must not break existing sessionStorage tokens from earlier sessions; `normalizeFunnelState` defaults handle it, and criterion 9 covers the round-trip, but a storage-key bump would orphan saved state and is therefore not planned.
- **Ungated fulfillment.** Pre-billing, the fulfillment route exposes paid content to anyone with the URL. Accepted for this slice (open decision 5); becomes a P0 the moment live billing exists without a gate.
- **Test suite size.** 49 existing test files; new tests must keep the `tests/*.test.mjs` glob clean and not slow `pnpm test` beyond the CI budget; keep new tests under one file per lane concern.
- **Copy overlap between L2 and L3** is the only intra-slice collision risk; the yield rule in section 10 exists because of it.
