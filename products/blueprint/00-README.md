# Agentic Income Operating Desk Blueprint

> **Personal commercial license: purchased copies are for the buyer's own business repositories and workflows. Not for resale or public redistribution.**

- **Product ID:** `blueprint`
- **Version:** `4.1.0` · **Released:** `2026-12-06` · **Price:** `$67` one-time
- **Merchant of record:** Polar.sh (handles VAT and sales tax at checkout; 30-day no-questions refund)
- **Public companion skills (MIT):** [github.com/frankxai/agentic-income-skills](https://github.com/frankxai/agentic-income-skills)

---

## What this operating desk builds

This package turns firsthand tool testing and technical comparison writing into a runnable, git-backed commercial system: workspace cadence, primary-sourced comparison templates, a 19-row verified recurring-payer CSV ledger across creator, cloud, GPU, and observability tools, a 4-stage offer ladder, and zero-dependency Node CLI tools that audit claims, model unit economics, validate partner catalogs, enforce single-rail checkout safety, and verify every file's SHA-256 checksum.

Every file in this archive is plain Markdown, CSV, JSON, TypeScript, or zero-dependency Node ESM so you can drop it into any repository and run it immediately with Node 22+ and any coding assistant.

## Package file map (install in order)

| Step | File | Format | Job |
|---|---|---|---|
| `01` | `00-README.md` | Markdown | 60-minute install sequence, CLI quickstart, and license boundaries |
| `02` | `operating-desk-architecture.md` | Markdown | Repository folder structure, daily 45-minute and weekly 60-minute cadence, scenario economics, and 30-day / 90-day kill criteria |
| `03` | `coding-tool-comparison-matrix.md` | Markdown | Primary-sourced matrix across Claude Code, OpenAI Codex, Gemini CLI, and Cursor plus reusable comparison page template and disclosure blocks |
| `04` | `recurring-payer-catalog.csv` | CSV | 19-row verified creator, cloud, GPU, and observability partner ledger with commission terms, cookie windows, primary source URLs, and non-affiliate alternatives |
| `05` | `offer-and-waitlist-ladder.md` | Markdown | 4-stage offer architecture (`$0` starter to `$19-$149` self-serve packs), waitlist validation protocol, and copyable TypeScript/JSON offer schema |
| `06` | `polar-fulfillment-checklist.md` | Markdown | Self-serve Polar.sh merchant-of-record setup, 3-gate fail-closed checkout pattern, attribution passthrough, and 12-point live purchase and refund rehearsal |
| `07` | `scripts/verify-manifest.mjs` | Node ESM | Zero-dependency SHA-256, byte-size, line-count, and LF integrity verifier for every file in the desk |
| `08` | `scripts/claims-audit.mjs` | Node ESM | Pre-publish FTC + EU Digital Fairness editorial linter catching unsourced multiples, unresolved placeholders, fake urgency, and missing affiliate disclosures |
| `09` | `scripts/catalog-check.mjs` | Node ESM | CSV schema validator, staleness detector, deterministic `enroll`/`watch`/`skip` classifier, and `programs.json` compiler |
| `10` | `scripts/offer-economics.mjs` | Node ESM | Fail-closed offer unit-economics, break-even order volume, and illustrative sensitivity scenario CLI |
| `11` | `reference/single-rail-checkout.ts` | TypeScript | Drop-in fail-closed single-rail checkout resolver enforcing strict Polar API vs. external URL mutual exclusion |
| `12` | `MANIFEST.json` | JSON | Machine-readable manifest with exact byte sizes, line counts, and SHA-256 digests for every delivered file |

## 60-second CLI quickstart (Node 22+, zero npm install)

Run these commands directly inside your extracted operating desk directory:

```bash
# 1. Verify byte-for-byte SHA-256 integrity across all deliverables
node scripts/verify-manifest.mjs

# 2. Validate 19-row recurring-payer-catalog.csv, check freshness, and export programs.json
node scripts/catalog-check.mjs recurring-payer-catalog.csv --max-age-days 90 --export-json programs.json

# 3. Audit any draft comparison or offer page before publishing
node scripts/claims-audit.mjs 00-README.md

# 4. Model unit contribution, break-even volume, and conservative/base scenarios
node scripts/offer-economics.mjs --price 67 --cost 4 --refund-pct 5 --visits 2000 --conv-pct 1.5 --goal 3000
```

## 60-minute first-day install sequence

### Minutes 00 to 10: Verify package integrity and create your desk folder

Copy this package into `docs/operating-desk/` or `products/operating-desk/` inside your repository and run `node scripts/verify-manifest.mjs`.

### Minutes 10 to 25: Set your cadence and stop rules

Open `operating-desk-architecture.md`. Select the weekly time budget that matches your real calendar (`Under 5 hours`, `5 to 10 hours`, or `10+ hours`), create the workspace folders, and fill out the 30-day seed kill-criterion block before publishing a single page.

### Minutes 25 to 45: Score your first comparison and verify partner routes

Open `coding-tool-comparison-matrix.md` and run `node scripts/catalog-check.mjs recurring-payer-catalog.csv`. Pick one category you use weekly in real work, score at least three tools against explicit criteria, name the strongest non-affiliate or open-source option first-class, and run `node scripts/claims-audit.mjs` on your draft before committing.

### Minutes 45 to 60: Wire your waitlist-first offer rung and single-rail checkout

Open `offer-and-waitlist-ladder.md`, `polar-fulfillment-checklist.md`, and `reference/single-rail-checkout.ts`. Attach one workflow-specific lead magnet (`$0`) and one gated `#request-access` product specification so checkout stays fail-closed until your test purchase passes.

## Explicit boundaries and who should skip this

- **Zero income promises:** Every financial table in this package is an illustrative arithmetic scenario under named assumptions. Traffic, conversion rates, partner terms, and refund rates vary widely and often start near zero during early indexing months.
- **Editorial discipline, not legal or tax advice:** The FTC 16 CFR Part 255, 16 CFR Part 465, and EU Digital Fairness checklists summarize primary regulatory guidance to keep editorial standards high. Consult a qualified attorney or accountant for jurisdiction-specific counsel.
- **Self-serve files, not done-for-you consulting:** Template-level support covers broken files, checksum mismatches, and version errata. Scoped repository implementation is a separate engagement on [agenticincome.ai/offers](https://www.agenticincome.ai/offers).

## Support and 30-day refund policy

If this package is not useful for your workflow, reply to your checkout receipt within 30 days of purchase for a full, no-questions refund processed back to your original payment method.

---

Copyright Frank Riemer · [agenticincome.ai](https://www.agenticincome.ai) · Personal commercial license.
