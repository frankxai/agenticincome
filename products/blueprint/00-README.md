# Agentic Income Operating Desk Blueprint

> **Personal commercial license: purchased copies are for the buyer's own business repositories and workflows. Not for resale or public redistribution.**

- **Product ID:** `blueprint`
- **Version:** `3.0.1` · **Released:** `2026-11-29` · **Price:** `$67` one-time
- **Merchant of record:** Polar.sh (handles VAT and sales tax at checkout; 30-day no-questions refund)
- **Public companion skills (MIT):** [github.com/frankxai/agentic-income-skills](https://github.com/frankxai/agentic-income-skills)

---

## What this operating desk builds

This package turns firsthand tool testing and technical comparison writing into a structured, git-backed commercial system: one workspace layout, one comparison workflow with a published scoring rubric and non-affiliate integrity, one dated recurring-payer ledger with a documented schema, one 4-stage offer and waitlist ladder, and one fail-closed Polar.sh checkout setup.

Every file in this archive is plain Markdown, CSV, or JSON so you can drop it directly into a repository, version it in git, and run it with Claude Code, OpenAI Codex, Gemini CLI, Cursor, or any standard text editor.

## Package file map (install in order)

| Step | File | Format | Job |
|---|---|---|---|
| `01` | `00-README.md` | Markdown | 60-minute install sequence, integrity verification, and license boundaries |
| `02` | `operating-desk-architecture.md` | Markdown | Repository folder structure, daily 45-minute and weekly 60-minute cadence, scenario economics, and 30-day / 90-day kill criteria |
| `03` | `coding-tool-comparison-matrix.md` | Markdown | Dated vendor-pricing and capability comparison across Claude Code, OpenAI Codex, Gemini CLI, and Cursor (as of 2026-09-28, no benchmark runs shipped) plus reusable comparison page template and disclosure blocks |
| `04` | `recurring-payer-catalog.csv` | CSV | 12-row dated partner ledger with commission terms, cookie windows, primary source URLs, verification dates, named non-affiliate alternatives, and an `actionability` flag. Schema is documented in the data dictionary below |
| `05` | `offer-and-waitlist-ladder.md` | Markdown | 4-stage offer architecture (`$0` starter, `$24-$129` self-serve packs, `$19/mo` continuity), waitlist validation protocol, and copyable TypeScript/JSON offer schema |
| `06` | `polar-fulfillment-checklist.md` | Markdown | Reusable Polar.sh merchant-of-record template: 3-gate fail-closed checkout, sandbox-first ordering, attribution passthrough, 12-check rehearsal, and one worked example |
| `07` | `MANIFEST.json` | JSON | Machine-readable manifest with exact byte sizes, line counts, and SHA-256 digests for every delivered file |

## Partner ledger data dictionary (`recurring-payer-catalog.csv`)

The CSV is one header row plus 12 data rows and nothing else, so any parser reads it directly without comment handling. This section is its schema: every column, its type, and every allowed value.

`unknown` in this file means one thing only: the vendor's own published terms do not state the value. It never means "we did not look".

| Column | Type | Allowed values and notes |
|---|---|---|
| `slug` | string | Lowercase `[a-z0-9-]`, unique per row. Joins to your own offer and page records |
| `tool_name` | string | Vendor display name |
| `category` | enum | `video`, `voice`, `voice-video`, `creator-stack`, `web-publishing`, `automation`, `community`, `workspace` |
| `program_status` | enum | `active` (open to new affiliates), `drift-watch` (terms changed recently, re-audit before promoting), `closed-to-new` (no new affiliates accepted) |
| `commission_terms` | string | The published rate, kept as published. A ceiling stays a ceiling: "up to 25%" is not a starting rate, and no row here infers one |
| `recurring_window` | enum | `12-month`, `lifetime`, `indefinite-tiered` (recurring with volume tiers), `recurring` (the published terms say recurring and give no duration), `one-time` (flat bounty, no recurring income), `closed` |
| `cookie_days` | integer days, or `unknown` | Attribution window in whole days. `unknown` = no window published on the official terms page. A third-party directory figure is not a substitute, and none has been inserted |
| `network` | enum | `direct`, `Impact`, `PartnerStack` |
| `non_affiliate_alternative` | string | A named free or open-source route a reader can take instead of the paid tool |
| `verified_at` | ISO date `YYYY-MM-DD` | The date a human opened `primary_source_url` and transcribed this row's terms. It is not a release date and not a claim about any other row |
| `primary_source_url` | https URL | The vendor page the terms were read from |
| `drift_risk_note` | string | How the row can change or fail: payout minimums, payout holds, geo limits, channel bans, attribution model |
| `actionability` | enum | `enroll`, `watch`, `skip`. Derived only from the other columns of the same row, never from judgement |

**What "verified" means here:** exactly one thing. A human read the vendor's own page on `verified_at` and transcribed the terms. It does not mean the terms are still current on the day you read this file, it is not a check of the vendor's payout history, and it is not an endorsement. Rows carry dates from `2026-08-16` to `2026-09-29`; treat any row older than 90 days as unverified and re-read it before you promote it, then record the new `verified_at`.

**How `actionability` is computed** (deterministic, so you can recompute it from the row):

1. `skip` when `program_status` is `closed-to-new`. The program cannot be joined, so no effort belongs here.
2. `watch` when the row is joinable but cannot be modelled as recurring income: `recurring_window` is `one-time`, or `cookie_days` is `unknown` because the attribution window is unconfirmed.
3. `enroll` only when the program is `active`, the window is recurring, and `cookie_days` is a published number.

As shipped: 4 `enroll`, 7 `watch`, 1 `skip`. Filter to `enroll` for a working shortlist, read `watch` rows for the missing fact, and leave `skip` rows as documentation of a closed door.

## 60-minute first-day install sequence

### Minutes 00 to 10: Verify package integrity and create your desk folder

Copy this package into `docs/operating-desk/` or `products/operating-desk/` inside your repository and verify SHA-256 checksums against `MANIFEST.json`:

```bash
node -e '
const fs = require("node:fs");
const crypto = require("node:crypto");
const path = require("node:path");
const manifest = JSON.parse(fs.readFileSync("MANIFEST.json", "utf8"));
for (const item of manifest.files) {
  const buf = fs.readFileSync(path.basename(item.path));
  const actual = crypto.createHash("sha256").update(buf).digest("hex");
  if (actual !== item.sha256) throw new Error(`Hash mismatch: ${item.path}`);
  console.log(`OK  ${actual.slice(0, 12)}  ${path.basename(item.path)} (${buf.length} B)`);
}
'
```

### Minutes 10 to 25: Set your cadence and stop rules

Open `operating-desk-architecture.md`. Select the weekly time budget that matches your real calendar (`Under 5 hours`, `5 to 10 hours`, or `10+ hours`), create the workspace folders, and fill out the 30-day seed kill-criterion block before publishing a single page.

### Minutes 25 to 45: Score your first comparison and verify partner routes

Open `coding-tool-comparison-matrix.md` and `recurring-payer-catalog.csv`. Pick one category you use weekly in real work, score at least three tools against explicit criteria, name the strongest non-affiliate or open-source option first-class, and place the FTC/EU disclosure block above the first monetized link.

### Minutes 45 to 60: Wire your waitlist-first offer rung

Open `offer-and-waitlist-ladder.md` and `polar-fulfillment-checklist.md`. Attach one workflow-specific lead magnet (`$0`) and one gated `#request-access` product specification so readers can inspect what you are building while checkout stays fail-closed until your Polar test purchase passes.

## Explicit boundaries and who should skip this

- **Zero income promises:** Every financial table in this package is an illustrative arithmetic scenario under named assumptions. Traffic, conversion rates, partner terms, and refund rates vary widely and often start near zero during early indexing months.
- **Editorial discipline, not legal or tax advice:** The FTC 16 CFR Part 255 and 16 CFR Part 465 disclosure notes summarize primary regulatory guidance as of September 2026 to keep editorial standards high. Consult a qualified attorney or accountant for jurisdiction-specific counsel.
- **Self-serve files, not done-for-you consulting:** Template-level support covers broken files, checksum mismatches, and version errata. Scoped repository implementation is a separate engagement on [agenticincome.ai/offers](https://www.agenticincome.ai/offers).

## Support and 30-day refund policy

If this package is not useful for your workflow, reply to your Polar.sh receipt within 30 days of purchase for a full, no-questions refund processed back to your original payment method.

---

Copyright Frank Riemer · [agenticincome.ai](https://www.agenticincome.ai) · Personal commercial license.
