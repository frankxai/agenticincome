# What to build next, and what to stop selling

Author: OpenCode orchestrator session, 2026-12-08.
Status: recommendation for founder decision. Not approved.
Sources: `data/funnel-catalog.json`, `lib/secrets-playbook.ts`, `docs/funnel/PRD.md`, `docs/funnel/COPY-DECK.md`.

## The ladder as it now stands

| Rung | Item | Price | State |
|---|---|---|---|
| Free | Income Flywheel Starter Kit | $0 | Built |
| Free | Agentic Income Skills & Quote Desk (MIT) | $0 | Built |
| Bump | First-Dollar Sprint & Stream Selector Workbook | $17 | Proposed |
| Core | Agentic Income Secrets: 6-Stream Playbook | $47 | Proposed, content already authored in `lib/secrets-playbook.ts` |
| Downsell | Builder Essentials (playbook + Claims Guard) | $79 | Proposed, both parts built |
| Upsell | Complete Operating Suite | $147 | Proposed, six parts built |
| Continuity | Private Intel Monthly Briefing | $19/mo | Built |
| Apex | Revenue System Implementation Sprint | Scoped | Built service |

The $47 product is the one that matters and it is the one that is least built as an artifact. The playbook's six chapters already exist as structured content with mechanisms, workflows, economics, failure modes and gate checks. What does not exist is the thing a buyer downloads: a versioned reader, a Markdown bundle, a JSON bundle, and a manifest with checksums that proves every promised file is present.

## Build in this order

1. **Package the playbook.** Seven files: `README.md`, six chapter Markdown files, `manifest.json`, plus the JSON export the reader already renders. Add a version string and a SHA-256 per file. This closes the gap between "proposed" and "sellable" without writing new content, and it is the only item on the ladder that every path passes through.
2. **The $17 workbook.** Three artifacts: a weighted six-stream scorecard, a 14-day sprint grid, and a pre-launch signoff sheet. A worksheet, not a book. It exists to remove the week a buyer would spend deciding, and it is the only offer that improves the core before the buyer has used it.
3. **Claims Guard as the gate, sold twice.** Already built. It is the honest justification for the $79 downsell (playbook plus the audit that runs before publishing) and one of the four packs in the $147 suite. Lead the $79 with the capability, never the $7 saving.
4. **Funnel Architecture Pack, $39.** Proposed. It maps directly to Stream 02 and Stream 06, which are the two streams a buyer can start without a client. Build it fourth because it is the add-on the most buyers will be shown, and because it is the missing skill pack behind the site's own funnel.
5. **Paid MCP & Metered Endpoint Pack, $39.** Proposed. Stream 04 has the cleanest unit economics and the highest risk of a buyer harming themselves with an uncapped wallet. The pack is mostly the spend-cap contract, the settlement metadata rules and a test harness.

## Do not build yet

- **Agent Team Pro, $129.** Checkout-gated until its payload exists. Keep it out of every funnel path; selling a core offer that cannot deliver is the defect the audit already found once.
- **Vibe OS Pack, $24.** Audio and music creators. It matches no stream in the playbook and should stay on `/catalog` only.
- **A second core offer.** `blueprint` at $67 currently carries `funnelRole: core_offer`. Two cores make the ladder ambiguous. Reclassify it as an add-on.

## Fix before any traffic arrives

- **Stream Pack 01 at $47** costs exactly what the core product costs. Either position it explicitly as the Stream 03 expansion pack, or reprice it. A same-price add-on reads as a competing core.
- **Builder Essentials saves $7.** Do not market the arithmetic. Market the Claims Guard.
- **The fulfillment route has no license gate.** Anyone with the URL reads the paid content. Acceptable while no money moves, a P0 the day billing connects.
- **The public `/secrets` page must never render chapters 02 to 06 in full.** One specimen chapter sells the manual; six give it away.

## The upsell rule

One recommendation, chosen by the stream the buyer picked, never a grid of nine. Stream 01 or 06 points at the studio kit; Stream 02 at the funnel pack; Stream 03 at Affiliate Ops plus Stream Pack 01; Stream 04 at the MCP pack; Stream 05 at Private Intel; any team at the suite. The full decision table is in `docs/funnel/PRD.md` section 5c. A bundle always supersedes its own included standalones in the total, and a declined offer is never shown twice in one session.
