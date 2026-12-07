# GenCreator Studio & Income Kit

> **Personal commercial license: purchased copies are for the buyer's own business repositories and workflows. Not for resale or public redistribution.**

- **Product ID:** `blueprint`
- **Version:** `4.2.0` · **Released:** `2026-12-07` · **Price band:** `$67` Core Desk / `$99` Studio Kit
- **Checkout rails:** Whop live bridge for creator downloadable kits; Polar.sh (`5% + $0.50/txn`) for verified repository and developer packs; 30-day no-questions refund
- **Public companion skills (MIT):** [github.com/frankxai/agentic-income-skills](https://github.com/frankxai/agentic-income-skills)

---

I built this kit after watching technical creators burn weeks on two dead ends: publishing tool listicles that break trust for a referral payout, or coding custom checkout flows before checking if one reader wants the file.

Everything in this folder runs inside a standard git repository on Node 22+ and Python 3.11+ with zero external package installs. You get the 19-row verified partner ledger, primary-sourced coding-tool benchmarks, a four-stage offer ladder, fail-closed single-rail checkout code, an interactive HTML Atlas, a five-tab Excel workbook, a styled PDF field guide, and four verification scripts.

Open `dist/gencreator-income-atlas.html` in any browser or run `node scripts/verify-manifest.mjs` first to verify every SHA-256 checksum before changing a single file.

## Package file map (install in order)

| Step | File | Format | Job |
|---|---|---|---|
| `01` | `00-README.md` | Markdown | 60-minute install sequence, CLI quickstart, and license boundaries |
| `02` | `operating-desk-architecture.md` | Markdown | Repository folder structure, daily 45-minute and weekly 60-minute cadence, scenario economics, and 30-day / 90-day kill criteria |
| `03` | `coding-tool-comparison-matrix.md` | Markdown | Primary-sourced matrix across Claude Code, OpenAI Codex, Gemini CLI, Cursor, and OpenCode plus reusable comparison template |
| `04` | `recurring-payer-catalog.csv` | CSV | 19-row verified video, creator, cloud, GPU, and observability partner ledger with commission terms, primary source URLs, and non-affiliate alternatives |
| `05` | `offer-and-waitlist-ladder.md` | Markdown | 4-stage offer ladder (`$0` starter to `$67–$99` studio kits and `$19/mo` briefs), waitlist validation rules, and TypeScript/JSON schema |
| `06` | `polar-fulfillment-checklist.md` | Markdown | Merchant-of-record comparison (Whop and Polar.sh), 3-gate fail-closed checkout pattern, and 12-point live purchase and refund rehearsal |
| `07` | `product-kit.md` | Markdown | Model 2 playbook for packaging repeatable client judgment into `$19–$149` self-serve digital kits |
| `08` | `service-kit.md` | Markdown | Model 1 playbook for outcome-priced service deliveries with fixed scope armor and kill rules |
| `09` | `system-kit.md` | Markdown | Model 3 playbook for comparison sites, disclosed partner registries, and monthly maintenance floors |
| `10` | `scripts/verify-manifest.mjs` | Node ESM | Zero-dependency SHA-256, byte-size, line-count, and LF verifier (binary-safe for `.xlsx` and `.pdf`) |
| `11` | `scripts/claims-audit.mjs` | Node ESM | Pre-publish FTC and EU Digital Fairness editorial linter catching hype multiples, placeholders, fake urgency, and missing disclosures |
| `12` | `scripts/catalog-check.mjs` | Node ESM | CSV schema validator, staleness detector, deterministic `enroll`/`watch`/`skip` classifier, and `programs.json` compiler |
| `13` | `scripts/offer-economics.mjs` | Node ESM | Fail-closed unit-economics, break-even order volume, and illustrative sensitivity scenario CLI |
| `14` | `reference/single-rail-checkout.ts` | TypeScript | Drop-in single-rail checkout resolver enforcing strict Polar API vs. external URL mutual exclusion |
| `15` | `dist/gencreator-income-atlas.html` | HTML5 + SVG | Self-contained interactive visual atlas (19-row partner payout comparator, live unit-economics slider, coding matrix, offer ladder) |
| `16` | `dist/gencreator-income-workbook.xlsx` | OOXML XLSX | Zero-dependency 5-sheet Excel workbook with live formulas, frozen headers, and scenario modeling |
| `17` | `dist/gencreator-income-blueprint-v4.2.pdf` | PDF 1.4 | Styled multi-page printable field guide built with zero external dependencies |
| `18` | `dist/gencreator-studio-income-kit-v4.2.zip` | ZIP + SHA-256 | Checksummed distribution archive verified against `dist/CHECKSUMS.sha256` |
| `19` | `MANIFEST.json` | JSON | Machine-readable manifest with byte sizes, line counts (text), and SHA-256 digests |

## 60-second CLI quickstart (Node 22+, zero npm install)

Run these commands directly inside your extracted kit directory (`products/blueprint/`):

```bash
# 1. Verify byte-for-byte SHA-256 integrity across text and binary deliverables
node scripts/verify-manifest.mjs

# 2. Validate 19-row recurring-payer-catalog.csv, check freshness, and export programs.json
node scripts/catalog-check.mjs recurring-payer-catalog.csv --max-age-days 120 --export-json programs.json

# 3. Audit any draft comparison, offer page, or HTML atlas before publishing
node scripts/claims-audit.mjs 00-README.md dist/gencreator-income-atlas.html --strict

# 4. Model unit contribution, break-even volume, and conservative/base scenarios
node scripts/offer-economics.mjs --price 67 --cost 4 --refund-pct 5 --visits 2000 --conv-pct 1.5 --goal 3000

# 5. Rebuild the interactive HTML Atlas after editing catalog or economics inputs
node scripts/build-atlas.mjs
```

## 60-minute first-day install sequence

### Minutes 00 to 10: verify package integrity and inspect the visual atlas

Copy this package into `docs/operating-desk/` or `products/blueprint/` inside your repository, run `node scripts/verify-manifest.mjs`, and open `dist/gencreator-income-atlas.html` locally to inspect all 19 partner rows and unit-economics sliders.

### Minutes 10 to 25: set your cadence and stop rules

Open `operating-desk-architecture.md`. Pick the weekly time budget that fits your calendar (`Under 5 hours`, `5 to 10 hours`, or `10+ hours`), create the workspace folders, and write your 30-day seed kill-criterion block before drafting a single page.

### Minutes 25 to 45: score your first comparison and verify partner routes

Open `coding-tool-comparison-matrix.md` and run `node scripts/catalog-check.mjs recurring-payer-catalog.csv`. Pick one category you actually use each week, test at least three tools on the same task, name the strongest non-affiliate or open-source option first-class, and run `node scripts/claims-audit.mjs --strict` on your draft before committing.

### Minutes 45 to 60: wire your waitlist-first offer rung and single-rail checkout

Open `offer-and-waitlist-ladder.md`, `polar-fulfillment-checklist.md`, and `reference/single-rail-checkout.ts`. Attach one workflow-specific lead magnet (`$0`) and one gated `#request-access` product specification so checkout stays fail-closed until a real-card purchase and refund test passes.

## Commercial disclosure and boundaries

- **Partner link disclosure:** The partner ledger in this kit (`recurring-payer-catalog.csv`) includes programs that may pay a referral commission if you publish links and a reader subscribes. Every comparison rule in this kit places hands-on tool fit and non-affiliate alternatives ahead of payout terms.
- **Zero income promises:** Every financial table in this kit, the HTML Atlas, the Excel workbook, and the PDF guide is an illustrative arithmetic scenario under explicit assumptions. Search traffic, conversion rates, partner terms, and refunds vary widely and often start near zero during early months.
- **Editorial discipline, not legal or tax advice:** The FTC 16 CFR Part 255, 16 CFR Part 465, and EU Digital Fairness checklists summarize primary regulatory guidance for editorial hygiene. Consult a qualified attorney or accountant for legal or tax counsel.
- **Self-serve files, not done-for-you consulting:** Support covers broken files, checksum mismatches, and version errata.

## Support and 30-day refund policy

If this kit is not useful for your workflow, reply to your checkout receipt within 30 days of purchase for a full, no-questions refund returned to your original payment method.

---

Copyright Frank Riemer · [agenticincome.ai](https://www.agenticincome.ai) · Personal commercial license.
