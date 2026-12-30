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

## Freedom Engine email capture refresh — 2026-12-07

Surface: `components/EmailCapture.tsx` shared across `/start`, `/offers/*`, and `/delivery/*`.

- **Job & Copy:** Aligns the shared email capture banner with the estate **Freedom Engine** dispatch identity (`Biweekly teardowns of AI tool margins, open product stacks, and inspectable solo-operator systems`), replacing apologetic opt-in disclaimers while leaving `/challenge` capture-free per the 18 November truth repair.
- **Availability Contract:** Retains the `/api/subscribe` mode probe (`checking` -> `webhook` | `manual_email` | `unwired` | `unavailable`), `/delivery/starter-kit` direct fallback on paused/unavailable intake, and `<noscript>` link.
- **Accessibility & Touch Targets:** Preserves `min-h-[44px]` (`py-3`) on both the email `<input>` and submit `<button>` plus `focus-visible:outline-2` (`#10b981` accent) rings per `DESIGN.md`.

## Offer access · 15 December 2026

A visitor with no access can still draft one tool comparison. Lead closed digital offers to the existing free Markdown kit, keep the full price labelled and preserve the original fallback anchor. Route scoped work to the existing founder studio even when intake is unavailable.

## MCP playground honesty, 22 December 2026

Surface: `components/McpPlayground.tsx` on `/mcp`. Not a protected surface. The form, the `fit_check` logic and the links stay as they are.

The panel used to say "HTTP MCP Live", "JSON-RPC 2.0 Response" and "Status: 200 OK" after a 200 ms timer, but it never called the server. It now says it runs in the browser, that no request goes to `/api/mcp`, and that the result was calculated on this page. The button reads "Check fit" and answers at once. Both sliders have a label tied to the control, and the result is announced to screen readers.

## Mobile navigation and network card · 22 December 2026

Surface: `components/Nav.tsx` on every page, the footer links and the network card heading (`app/globals.css`). Copy, destinations, prices and checkout stay as they are.

- **Job:** a phone reader reaches any main section with a thumb and can see which section they are in.
- **Targets:** below 640px each section link is at least 44px tall and 36px wide, and footer links get a 44px row (`DESIGN.md` §5). From 640px up the header keeps its previous height.
- **Current section:** the link for the current route and its child routes carries `aria-current="page"`, ink text and a 2px accent underline. A route outside the menu, such as `/`, marks nothing.
- **Network card:** the heading scales down and may wrap, so the domain name stays inside the card at 375px.
- **Landmarks:** the desktop bar is labelled Main and the phone row Sections.

## Website review, 2026-12-22

Surface: `/workbench/site-review`, `components/SiteReview.tsx`, `POST /api/site-review`.

### Audience

A founder with a live website who asks "what should I fix first?" and wants an answer before a sales call.

### Conversion

Primary: start a review and read three fixes with pictures. No email is asked. Secondary, after the result: take the list along, or ask Frank to fix them. That email already holds the three fixes. It replaced a link to `frankx.ai/work-with-me`, which sells AI architecture from €3,000 and never mentions a website. No price is shown because none has been set.

### Scene order

1. The question as headline, what happens, one address field, one confirmation, one button.
2. One sheet. It opens with the review of this website from 22 December 2026, shows progress while running, then holds the visitor's own review.
3. What the review can and cannot tell.

### States

Example, running (named steps, stop button), finished, nothing found, stopped with a reason, closed. The closed state is what the live site shows until the service is set up. The same form then opens an email to Frank, who runs the review by hand and replies. That tests whether anyone wants it before a second project, a key and a store are paid for and looked after.

### Directions compared

1. One sheet: the example becomes the result. Chosen: it shows the value before asking for anything, and screenshots get the full width.
2. Form left, result right, as in the offer brief. Beaten: there is one field to fill in, so half the width would stay empty while pictures shrink.
3. A live picture of the browser at work. Beaten: it entertains during the wait and says nothing about what to fix.

## Paid community, 2026-12-25

A coach has eight hours a month. Find a seat count that pays for the clinic and leaves enough time to keep the promise. Change net receipts, workload, costs or capacity. Inspect the result, challenge the assumptions with a longer review, then write the offer brief. The browser does the arithmetic without collecting inputs. Referrals are optional and have no influence on the model.

## One-week sales plan, 2026-12-29

Surface: `/plan`. Rules: `lib/sales-plan.ts`.

- **Buyer:** someone with one proven skill who is trying to make a sale this week.
- **Job:** find the first point where buyers stop and leave with steps that fit the hours available.
- **Primary action:** the free tool for that point. The paid pack and any partner tool come after the plan.
- **Order:** offer, seen, asked, paid, back. A visitor without an offer always starts at the offer.
- **Partner tools:** shown only where a step needs one, with the commission stated before the link and a free alternative named. Three of five points say no tool is needed.
- **Closed states:** the plan is complete with checkout and email intake off. Each product line reads the same server check as its offer page.
- **Measure:** `sales_plan_finished` by blocked point, then `owned_offer_clicked` and `affiliate_click` with source `sales-plan`.

## Ten-day page sprint, 2026-12-29

Surface: `/offers/implementation-sprint`. Mail text: `lib/sprint-brief.ts`.

- **Buyer:** someone who already sells something, or has people following their work, and can name one page that has to do better.
- **Job:** see what the ten days produce, then send a brief that is good enough for a scope and a price.
- **Primary action:** write the brief. It opens in the visitor's own mail program, so it works while on-site intake is off.
- **Scope:** unchanged. The days and deliverables come from `products/implementation-sprint/PRODUCT.md`; a test compares the days.
- **Price:** from €4,500 for one page, excluding VAT. Frank delegated the figure on 29 December 2026. It sits between the two nearest FrankX offers, the assessment from €3,000 and the architecture sprint from €8,000. `lib/offers.ts` holds the number and the page reads it.
- **Privacy:** nothing is stored or posted. Analytics records that the button was used, never the text.
- **Measure:** `implementation_request_clicked` with source `sprint-brief-email`, `sprint-brief-copy` or `sprint-form`.

## Offers page, 2026-12-29

Reader: someone with one proven skill who wants to sell it and does not yet know which offer fits.
Primary action: open the free kit or look at the page sprint. Both can be started today.
Order: the two starting points, three free kits with a real sample and a direct download each, one paid kit,
a link to the one-week plan, two products in preparation, answers before buying. Prices come from `lib/offers.ts`. A buy button appears only when
checkout is live for that kit.

## Services, 2026-12-30

Surface: `/services`. Services and prices: `lib/services.ts`. Proposal text: `lib/proposal.ts`.

- **Buyer:** a founder or product lead who needs a better page, or whose developers want to build with AI agents without breaking things.
- **Job:** see real work, understand what each service produces and costs, and leave with a written proposal.
- **Primary action:** write the proposal. It names the price, the result, what we need and the finish line, and can be copied for a colleague before anything is sent.
- **Prices:** the page sprint reads `lib/offers.ts`. The review, the agent setup and the monthly partner use the starting prices already public at `frankx.ai/work-with-me`, read on 30 December 2026.
- **Proof:** our own five live products, labelled as such, and the dated record of pull request 256 with its failed build. No client work is shown because none has been cleared.
- **Privacy:** nothing is stored or posted. Analytics records that a button was used, never the text.
- **Measure:** `implementation_request_clicked` with source `proposal-email` or `proposal-copy`.
- **Menu:** Services, Plan, Free kits, Proof. MCP, Build, Operate, Trust and Pack moved to the footer. No address changed.
- **Directions compared:** (1) the workshop scene, then live products, then services: chosen, because it shows people and finished work before asking for anything. (2) The proposal form as the first screen: beaten, it asks before it shows. (3) A grid of screenshots as the first screen: beaten, five different brands hide what is for sale.
- **Independent review:** a separate reviewer read the first version cold and said revise. Changed after it: buyer and price on the first screen, the red design check added to the record, the buttons moved to the end of the document, one-off and monthly prices kept apart, a photo and background of Frank, and two promises the page could not support removed.
- **Open, for Frank:** deposit and stop rule, reply time, hours in the monthly partner, legal business name, whether the record may link to GitHub (a test forbids links to this repository, which is public today), and whether the lobster stays (it can be mistaken for another company's mascot).

## Services guide, 2026-12-30

Replaces the first screen of `/services` described above and its first-screen prices. Rules and files: `lib/first-fix.ts`. Screen: `app/services/Guide.tsx`.

- **Order of the page:** two questions, one priority with a file, one recommended next step, proof, proposal with the price. Something useful comes before anything is asked for.
- **Free part:** three topics and twelve situations. Each gives one priority, three timed steps and a file that differs per situation: a page brief, an AGENTS.md or a handover sheet. No email is asked for. No AI writes it, so the same answers always give the same result.
- **Small paid step:** the written check, new, €290, three working days. It comes off a page sprint or agent setup booked within 30 days of receiving it. The amount, the days and the discount are proposals until Frank approves them.
- **Advice:** fixed rules, one recommendation, always with the reason. No check is offered when there is no page or no first change yet. A task under six hours a month gets free advice only.
- **Price:** beside the step it belongs to, in the proposal, and in the last question on the page. Not on the first screen.
- **Addition:** one, at the end of the proposal, never something already chosen.
- **History:** the two choices are in the address and the result is rendered on the server, so a shared link, Back and reload work. Typed words stay in memory and never reach the address or analytics.
- **References (Refero):** Microsoft 365 plan finder, flow 9794 (one question at a time, one plan marked as advice); Metaview interview evaluation (result first, then detail, then one offer); Polaroid gift finder, flow 9471 (few steps, visible answers); Mora (the product itself on the first screen).
- **Directions compared:** (1) question on the first screen beside the workshop scene: chosen, no extra click before the first answer. (2) A button that opens a separate quiz page: beaten, one more step and the scene says nothing about the visitor. (3) A form asking for a website address: beaten, the live review answers by email, so nothing useful would appear at once.
- **Independent review:** a separate reviewer walked the first version and said revise. Changed after it: Back and typed words are kept, results no longer offer to check something that does not exist, the visitor's own text is never overwritten, no service is chosen in advance, the server renders the result (the page jumped before), the file depends on both answers, the discount has its own line, small numbers read correctly, and three claims were toned down.
- **Measure:** `service_guide_finished`, `service_guide_file_taken`, `service_guide_step_chosen`, then `implementation_request_clicked`.
