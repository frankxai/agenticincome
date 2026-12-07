#!/usr/bin/env node
/**
 * build-atlas.mjs: Generates dist/gencreator-income-atlas.html from live
 * recurring-payer-catalog.csv and offer-economics.mjs formulas.
 *
 * Self-contained single-file HTML5 + inline SVG + embedded JSON + light/dark/print CSS.
 * Zero external runtime dependencies.
 *
 * Usage:
 *   node products/blueprint/scripts/build-atlas.mjs
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { analyzeCatalog } from './catalog-check.mjs'
import { evaluateOfferEconomics } from './offer-economics.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const BLUEPRINT_DIR = path.resolve(HERE, '..')
const DIST_DIR = path.join(BLUEPRINT_DIR, 'dist')
export const ATLAS_OUT_PATH = path.join(DIST_DIR, 'gencreator-income-atlas.html')

function estimatePartnerValue100(row) {
  if (row.program_status === 'closed-to-new') {
    return { usd12m: 0, basis: 'closed / credit-only ($0 cash)' }
  }
  const slug = row.slug
  const map = {
    'systeme-io': { usd12m: 720, basis: '60% x $100 x 12 mo (first year of lifetime)' },
    kit: { usd12m: 600, basis: '50% x $100 x 12 mo (then 10-20% tiered)' },
    beehiiv: { usd12m: 600, basis: '50% x $100 x 12 mo' },
    framer: { usd12m: 600, basis: '50% x $100 x 12 mo' },
    skool: { usd12m: 480, basis: '40% x $100 x 12 mo (first year of lifetime)' },
    capcut: { usd12m: 420, basis: 'up to 35% x $100 x 12 mo (geo-restricted)' },
    make: { usd12m: 420, basis: '35% x $100 x 12 mo' },
    'n8n-cloud': { usd12m: 360, basis: '30% x $100 x 12 mo' },
    synthesia: { usd12m: 300, basis: '25% x $100 x 12 mo (Starter/Creator)' },
    elevenlabs: { usd12m: 264, basis: '22% x $100 x 12 mo (11% Business)' },
    'better-stack': { usd12m: 240, basis: '20% x $100 x 12 mo' },
    railway: { usd12m: 180, basis: '15% x $100 x 12 mo' },
    'cherry-servers': { usd12m: 120, basis: '10% x $100 x 12 mo (first year of lifetime)' },
    runpod: { usd12m: 120, basis: '10% x $100 x 12 mo (serverless/pod spend)' },
    ovhcloud: { usd12m: 70, basis: '$3-$137+ one-time CPA (illustrative $70 mid-tier)' },
    upcloud: { usd12m: 32, basis: 'EUR 10 trial + EUR 20 conversion (~$32 USD equiv)' },
    descript: { usd12m: 25, basis: '$25 flat one-time bounty' },
  }
  return map[slug] ?? { usd12m: 0, basis: 'verify terms directly' }
}

const CODING_TOOLS = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    vendor: 'Anthropic',
    surface: 'Terminal-first tool + IDE bridges',
    license: 'Proprietary client; public plugin spec',
    entryPrice: 'Claude Pro ($20/mo), Max ($100+/mo), or API',
    contract: 'CLAUDE.md + .claude/skills/ + hooks',
    affiliateCash: 'None (Enterprise Partner Network only)',
    bestFor: 'Multi-file repo refactors, git worktrees, deterministic hooks',
    sourceUrl: 'https://code.claude.com/docs/en/setup',
    scores: { accuracy: 4.8, cost: 3.9, portability: 4.3, safety: 4.7, setup: 4.4 },
  },
  {
    id: 'codex-cli',
    name: 'Codex CLI & App',
    vendor: 'OpenAI',
    surface: 'Rust CLI + IDE extension + desktop/cloud',
    license: 'Open source (Apache-2.0)',
    entryPrice: 'ChatGPT Free/Go ($8), Plus ($20/mo), Pro ($100+), API',
    contract: 'AGENTS.md + config.toml sandbox policies',
    affiliateCash: 'None (Enterprise Partner Network only)',
    bestFor: 'Auditable Rust sandbox execution and ChatGPT Plus/Pro users',
    sourceUrl: 'https://github.com/openai/codex',
    scores: { accuracy: 4.6, cost: 4.2, portability: 4.7, safety: 4.8, setup: 4.5 },
  },
  {
    id: 'gemini-cli',
    name: 'Gemini CLI',
    vendor: 'Google',
    surface: 'Terminal CLI (@google/gemini-cli)',
    license: 'Open source (Apache-2.0)',
    entryPrice: 'Paid Gemini API key or Vertex AI auth',
    contract: 'GEMINI.md + workspace context',
    affiliateCash: 'None (Cloud partner track only)',
    bestFor: 'Teams already standardized on Vertex AI or Gemini API billing',
    sourceUrl: 'https://github.com/google-gemini/gemini-cli',
    scores: { accuracy: 4.3, cost: 4.0, portability: 4.4, safety: 4.2, setup: 4.1 },
  },
  {
    id: 'cursor',
    name: 'Cursor',
    vendor: 'Anysphere',
    surface: 'AI-native code editor (VS Code fork)',
    license: 'Proprietary editor',
    entryPrice: 'Pro / Pro+ / Ultra tiers + usage overage',
    contract: '.cursor/rules + AGENTS.md support',
    affiliateCash: 'None cash ($25 usage credit referral, max 10/cycle)',
    bestFor: 'Visual diff review, tab autocomplete, inline multi-file edits',
    sourceUrl: 'https://forum.cursor.com/t/cursor-referral-program/40555',
    scores: { accuracy: 4.5, cost: 3.6, portability: 3.7, safety: 4.0, setup: 4.8 },
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    vendor: 'Anomaly (OSS slot)',
    surface: 'Terminal TUI/CLI (anomalyco/opencode)',
    license: 'Open source',
    entryPrice: 'Free CLI + BYOK (75+ providers) or Go ($10/mo)',
    contract: 'AGENTS.md + opencode.json',
    affiliateCash: 'None (Open-source project)',
    bestFor: 'Strict BYOK or local-model builders avoiding vendor lock-in',
    sourceUrl: 'https://github.com/anomalyco/opencode',
    scores: { accuracy: 4.1, cost: 4.8, portability: 4.9, safety: 4.2, setup: 4.0 },
  },
]

const OFFER_LADDER = [
  {
    stage: 'Stage 01 · Entry',
    code: 'entry',
    price: 'Free ($0)',
    job: 'Deliver one 30-minute benchmark win with zero login wall',
    deliverables: 'On-site workflow checklist, comparison rubric, open-source MIT CLI scripts',
    gate: 'Live Day 1; collects optional workflow-updates email without blocking read access',
    killRule: 'N/A — permanent trust foundation',
  },
  {
    stage: 'Stage 02 · Focused pack',
    code: 'pack',
    price: '$24 to $39',
    job: 'Automate or audit one recurring publishing bottleneck cleanly',
    deliverables: 'Single-purpose audit pack, PRODUCT.md spec, SHA-256 MANIFEST.json',
    gate: '#request-access waitlist until 15+ qualified signups or live card test passes',
    killRule: 'Archive if under 5 requests after 300 qualified offer views',
  },
  {
    stage: 'Stage 03 · Studio & income kit',
    code: 'system',
    price: '$67 to $99',
    job: 'Install the full operating desk, atlas, workbook, PDF guide, and audit CLIs',
    deliverables: '8 playbooks, 19-row CSV, 4 Node CLIs, TS checkout guard, HTML Atlas, XLSX, PDF, ZIP',
    gate: 'Whop live bridge (creator kits) or Polar.sh (verified repo kits); 30-day refund',
    killRule: '90-day gate: combined net > $0 and all vendor terms verified under 90 days',
  },
  {
    stage: 'Stage 04 · Continuity & sprints',
    code: 'continuity',
    price: '$19/mo or Scoped',
    job: 'Track monthly partner/pricing diffs or implement a desk on an isolated branch',
    deliverables: 'Monthly dated YYYY-MM-BRIEF.md diff report or scope-first repo sprint',
    gate: 'Continuity waits until 3 sample briefs exist; sprints require signed scope first',
    killRule: 'Quarterly review: 2 negative answers trigger 30-day wind-down',
  },
]

export function buildAtlasData() {
  const csvPath = path.join(BLUEPRINT_DIR, 'recurring-payer-catalog.csv')
  const csvText = readFileSync(csvPath, 'utf8')
  const catalog = analyzeCatalog(csvText, { asOfDate: '2026-12-07', maxAgeDays: 120 })
  if (!catalog.ok) {
    throw new Error(`Catalog validation failed: ${catalog.errors.join('; ')}`)
  }

  const partners = catalog.rows.map((row) => ({
    ...row,
    ...estimatePartnerValue100(row),
  }))

  const economicsPresets = {
    core67: evaluateOfferEconomics({
      unitPrice: 67,
      unitCost: 4,
      refundRatePct: 5,
      monthlyVisits: 2000,
      conversionRatePct: 1.5,
      monthlyGoal: 3000,
    }),
    studio99: evaluateOfferEconomics({
      unitPrice: 99,
      unitCost: 5.5,
      refundRatePct: 5,
      monthlyVisits: 2000,
      conversionRatePct: 1.5,
      monthlyGoal: 3000,
    }),
    pack39: evaluateOfferEconomics({
      unitPrice: 39,
      unitCost: 2.5,
      refundRatePct: 5,
      monthlyVisits: 2000,
      conversionRatePct: 1.5,
      monthlyGoal: 3000,
    }),
  }

  return {
    kit: {
      name: 'GenCreator Studio & Income Kit',
      version: '4.2.0',
      releasedAt: '2026-12-07',
      priceBand: '$67 Core Desk / $99 Studio Kit',
      checkoutNote: 'Whop live bridge for creator downloadable kits; Polar.sh primary for verified developer/repo packs.',
    },
    catalogSummary: catalog.summary,
    partners,
    economicsPresets,
    codingTools: CODING_TOOLS,
    offerLadder: OFFER_LADDER,
  }
}

export function buildAtlasHtml(data = buildAtlasData()) {
  const payload = JSON.stringify(data).replace(/</g, '\\u003c')
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>GenCreator Studio &amp; Income Atlas (v${data.kit.version})</title>
<style>
:root {
  --bg: #f6f7f9;
  --surface: #ffffff;
  --soft: #eef1f5;
  --line: #d7dce6;
  --ink: #0c1018;
  --muted: #525b70;
  --impl: #047857;
  --tech: #0e7490;
  --money: #b45309;
  --warn: #b91c1c;
  --display: "Bricolage Grotesque", "Segoe UI", system-ui, -apple-system, sans-serif;
  --body: "Geist", "Segoe UI", system-ui, -apple-system, sans-serif;
  --mono: "Geist Mono", "Cascadia Code", Consolas, monospace;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #07090f;
    --surface: #0e121c;
    --soft: #141927;
    --line: #20273a;
    --ink: #f1f4fa;
    --muted: #98a2b8;
    --impl: #10b981;
    --tech: #22d3ee;
    --money: #f59e0b;
    --warn: #f87171;
    color-scheme: dark;
  }
}
:root[data-theme="dark"] {
  --bg: #07090f;
  --surface: #0e121c;
  --soft: #141927;
  --line: #20273a;
  --ink: #f1f4fa;
  --muted: #98a2b8;
  --impl: #10b981;
  --tech: #22d3ee;
  --money: #f59e0b;
  --warn: #f87171;
  color-scheme: dark;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { transition: none !important; animation: none !important; }
}
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font: 15px/1.6 var(--body);
  padding-left: max(16px, env(safe-area-inset-left, 0px));
  padding-right: max(16px, env(safe-area-inset-right, 0px));
}
main {
  max-width: 1140px;
  margin: 0 auto;
  padding: 32px 0 80px;
  display: grid;
  gap: 52px;
}
h1, h2, h3 {
  font-family: var(--display);
  margin: 0;
  letter-spacing: -0.015em;
  text-wrap: balance;
}
h1 { font-size: clamp(2rem, 4.4vw, 3.2rem); line-height: 1.08; font-weight: 700; }
h2 { font-size: clamp(1.35rem, 2.5vw, 1.85rem); line-height: 1.2; font-weight: 700; }
h3 { font-size: 1.05rem; font-weight: 600; }
p { margin: 0; max-width: 70ch; }
a { color: var(--tech); text-underline-offset: 2px; }
a:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible {
  outline: 2px solid var(--tech);
  outline-offset: 2px;
}
button, input, select, a { touch-action: manipulation; }
.topbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--line);
}
.navlinks { display: flex; flex-wrap: wrap; gap: 14px; font: 500 12px/1 var(--mono); }
.navlinks a { text-decoration: none; color: var(--muted); }
.navlinks a:hover { color: var(--ink); }
.theme-toggle {
  display: inline-flex;
  gap: 4px;
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 3px;
  background: var(--surface);
}
.theme-btn {
  border: 0;
  background: transparent;
  color: var(--muted);
  font: 500 12px/1 var(--mono);
  padding: 6px 10px;
  border-radius: 999px;
  cursor: pointer;
}
.theme-btn[aria-pressed="true"] {
  background: var(--ink);
  color: var(--bg);
}
.eyebrow {
  font: 500 12px/1.2 var(--mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}
.lede { color: var(--muted); font-size: 1.05rem; }
.hero { display: grid; gap: 18px; }
.counts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}
.counts div { display: grid; gap: 3px; }
.counts b { font: 700 1.5rem/1.1 var(--mono); font-variant-numeric: tabular-nums; }
.section { display: grid; gap: 18px; min-width: 0; }
.section > header { display: grid; gap: 6px; }
.panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 20px;
  min-width: 0;
}
.notice {
  border-left: 3px solid var(--money);
  background: var(--soft);
  padding: 12px 16px;
  border-radius: 4px;
  font-size: 13px;
}
.scroll { overflow-x: auto; max-width: 100%; }
.mono, .num { font-family: var(--mono); font-variant-numeric: tabular-nums; }
.muted { color: var(--muted); }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  font: 500 12px/1 var(--mono);
  padding: 7px 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink);
  cursor: pointer;
}
.chip[aria-pressed="true"] {
  background: var(--ink);
  color: var(--bg);
  border-color: var(--ink);
}
.pill {
  display: inline-block;
  font: 500 11px/1 var(--mono);
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid var(--line);
  background: var(--soft);
}
.pill.enroll { color: var(--impl); border-color: var(--impl); }
.pill.watch { color: var(--money); border-color: var(--money); }
.pill.skip { color: var(--muted); }
.calc-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
  gap: 24px;
  align-items: start;
}
.inputs-grid { display: grid; gap: 12px; }
.field { display: grid; gap: 5px; font-size: 13px; }
.field-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.field input[type="number"] {
  font: 500 14px var(--mono);
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 5px;
  background: var(--bg);
  color: var(--ink);
  width: 100%;
}
.field input[type="range"] { width: 100%; accent-color: var(--tech); }
.kpi-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
}
.kpi-box {
  background: var(--soft);
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 12px;
  display: grid;
  gap: 4px;
}
.kpi-box b { font: 700 1.45rem/1.1 var(--mono); font-variant-numeric: tabular-nums; }
.waterfall { display: grid; gap: 8px; margin-top: 14px; }
.wrow {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 96px;
  gap: 12px;
  align-items: center;
  font-size: 13px;
}
.wtrack { height: 9px; background: var(--soft); border-radius: 3px; overflow: hidden; }
.wbar { height: 100%; background: var(--warn); }
.wbar.keep { background: var(--impl); }
.scenarios-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px;
  margin-top: 14px;
}
.sc-card {
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 12px;
  display: grid;
  gap: 4px;
  background: var(--bg);
}
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th, td {
  text-align: left;
  padding: 9px 10px;
  border-bottom: 1px solid var(--line);
  vertical-align: top;
}
th {
  font: 600 11px/1.2 var(--mono);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
  background: var(--soft);
}
.board {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 14px;
}
.card {
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 16px;
  background: var(--surface);
  display: grid;
  gap: 8px;
  align-content: start;
}
svg text { fill: var(--ink); font-family: var(--mono); font-size: 11px; }
svg .sub { fill: var(--muted); }
svg .grid { stroke: var(--line); stroke-width: 1; }
svg .node { fill: var(--surface); stroke: var(--line); stroke-width: 1.5; }
svg .node.impl { stroke: var(--impl); }
svg .node.tech { stroke: var(--tech); }
svg .node.money { stroke: var(--money); }
svg .flow { fill: none; stroke: var(--tech); stroke-width: 1.5; opacity: 0.8; }
svg .bar.enroll { fill: var(--impl); }
svg .bar.watch { fill: var(--money); }
svg .bar.skip { fill: var(--muted); opacity: 0.45; }
.rubric-controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}
footer {
  border-top: 1px solid var(--line);
  padding-top: 20px;
  color: var(--muted);
  font-size: 12px;
  display: grid;
  gap: 6px;
}
@media (max-width: 760px) {
  .calc-grid { grid-template-columns: 1fr; }
}
@media print {
  :root, :root[data-theme="dark"] {
    --bg: #ffffff;
    --surface: #ffffff;
    --soft: #f4f6f8;
    --line: #d0d7de;
    --ink: #0f172a;
    --muted: #475569;
    --impl: #047857;
    --tech: #0e7490;
    --money: #b45309;
    --warn: #b91c1c;
    color-scheme: light;
  }
  .theme-toggle, .chips, .navlinks { display: none !important; }
  main { padding: 0; gap: 28px; }
  .panel, .card { break-inside: avoid; }
}
</style>
</head>
<body>
<main>
  <header class="topbar">
    <nav class="navlinks" aria-label="Atlas sections">
      <a href="#architecture">Architecture</a>
      <a href="#partners">19-Row Ledger</a>
      <a href="#economics">Unit Economics</a>
      <a href="#coding">Coding Matrix</a>
      <a href="#ladder">Offer Ladder</a>
    </nav>
    <div class="theme-toggle" role="group" aria-label="Color theme">
      <button type="button" class="theme-btn" data-theme-pick="system" aria-pressed="true">System</button>
      <button type="button" class="theme-btn" data-theme-pick="light" aria-pressed="false">Light</button>
      <button type="button" class="theme-btn" data-theme-pick="dark" aria-pressed="false">Dark</button>
    </div>
  </header>

  <section class="hero">
    <span class="eyebrow">GenCreator Studio &amp; Income Kit · v${data.kit.version} · ${data.kit.releasedAt}</span>
    <h1>Inspectable unit economics, verified partner terms, and honest tool scoring in one file</h1>
    <p class="lede">This offline HTML Atlas compiles directly from <code>recurring-payer-catalog.csv</code> and <code>offer-economics.mjs</code> inside the GenCreator Studio &amp; Income Kit (${data.kit.priceBand}). Every partner row links to a primary vendor source, carries an explicit non-affiliate alternative, and models revenue only as arithmetic scenarios under named inputs.</p>
    <div class="notice">
      <strong>Commercial disclosure &amp; scenario notice:</strong> This atlas documents verified referral commission terms for editorial planning; if you publish affiliate links, place an explicit disclosure above the first compensated link. All revenue numbers below are illustrative arithmetic scenarios under explicit assumptions, never income guarantees.
    </div>
    <div class="counts" id="heroCounts"></div>
  </section>

  <section class="section" id="architecture">
    <header>
      <span class="eyebrow">01 · Operating loop</span>
      <h2>How hands-on benchmarks turn into checksummed digital kits</h2>
      <p class="muted">Recommendation precedes monetization: every tool is tested on the same task before checking whether a partner link exists.</p>
    </header>
    <div class="panel scroll">
      <svg id="archSvg" viewBox="0 0 1060 220" width="1060" role="img" aria-label="Five-stage operating loop diagram"></svg>
    </div>
  </section>

  <section class="section" id="partners">
    <header>
      <span class="eyebrow">02 · Verified 19-row partner ledger</span>
      <h2>Illustrative 12-month commission per $100/mo referred subscriber</h2>
      <p class="muted">Computed from <code>recurring-payer-catalog.csv</code>. Green bars are active recurring programs with published cookie windows (<code>enroll</code>); amber bars need portal verification or pay once (<code>watch</code>); grey bars are closed or credit-only (<code>skip</code>). Every row pairs a primary source URL with a non-affiliate alternative.</p>
    </header>
    <div class="chips" id="actionChips" role="group" aria-label="Filter partners by actionability"></div>
    <div class="chips" id="catChips" role="group" aria-label="Filter partners by category"></div>
    <div class="panel scroll" id="partnerChart"></div>
    <div class="panel scroll" id="partnerTable"></div>
  </section>

  <section class="section" id="economics">
    <header>
      <span class="eyebrow">03 · Interactive unit economics</span>
      <h2>Test price, fees, refunds, and visit conversion against offer-economics.mjs</h2>
      <p class="muted">Move any input or pick a kit preset below. Formulas match <code>scripts/offer-economics.mjs</code> cent-for-cent and remain illustrative arithmetic scenarios only.</p>
    </header>
    <div class="panel">
      <div class="chips" id="presetChips" role="group" aria-label="Kit pricing presets" style="margin-bottom:16px"></div>
      <div class="calc-grid">
        <div class="inputs-grid" id="calcInputs"></div>
        <div id="calcOutput"></div>
      </div>
    </div>
  </section>

  <section class="section" id="coding">
    <header>
      <span class="eyebrow">04 · Primary-sourced coding tool matrix</span>
      <h2>Weighted benchmark across five coding tools (zero cash affiliate programs)</h2>
      <p class="muted">Because none of these five tools pays a cash commission, thin comparison sites skip them. Re-weight the five criteria below to match your workflow constraints.</p>
    </header>
    <div class="panel">
      <div class="rubric-controls" id="rubricSliders"></div>
      <div class="scroll" id="codingTable"></div>
    </div>
  </section>

  <section class="section" id="ladder">
    <header>
      <span class="eyebrow">05 · Four-stage offer ladder &amp; kill gates</span>
      <h2>Validate demand with checksummed manifests before opening checkout</h2>
      <p class="muted">${data.kit.checkoutNote}</p>
    </header>
    <div class="board" id="ladderBoard"></div>
  </section>

  <footer>
    <span>Built deterministically by <code>node products/blueprint/scripts/build-atlas.mjs</code> · Personal commercial license · Frank Riemer</span>
    <span>Verify package integrity: <code>node products/blueprint/scripts/verify-manifest.mjs</code> · Audit claims: <code>node products/blueprint/scripts/claims-audit.mjs --strict</code></span>
  </footer>
</main>

<script id="atlas-data" type="application/json">${payload}</script>
<script>
const DATA = JSON.parse(document.getElementById('atlas-data').textContent);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const roundCents = (v) => Math.round(v * 100) / 100;
const usd = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Theme switcher
(function initTheme() {
  const btns = document.querySelectorAll('.theme-btn');
  const setTheme = (mode) => {
    if (mode === 'system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', mode);
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themePick === mode)));
  };
  btns.forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.themePick)));
})();

// Hero counts
$('heroCounts').innerHTML = [
  [DATA.catalogSummary.total, 'verified partner rows'],
  [DATA.catalogSummary.enroll, 'ready to enroll (recurring + cookie)'],
  [DATA.catalogSummary.watch, 'watch / verify or flat CPA'],
  [DATA.catalogSummary.skip, 'closed / non-cash baseline'],
  [DATA.codingTools.length, 'coding tools benchmarked'],
  [DATA.offerLadder.length, 'offer ladder stages'],
].map(([num, label]) => '<div><b>' + esc(num) + '</b><span class="muted" style="font-size:12px">' + esc(label) + '</span></div>').join('');

// Architecture SVG
(function drawArch() {
  const stages = [
    ['01 · Intent', 'Real switching friction', 'tech'],
    ['02 · Benchmark', 'Same task, dated sources', 'impl'],
    ['03 · Payer Ledger', 'Non-affiliate alternative 1st', 'money'],
    ['04 · Owned Capture', '$0 workflow checklist', 'tech'],
    ['05 · Studio Kit', '$67-$99 + SHA-256 receipt', 'impl'],
  ];
  const W = 184, H = 76, Y = 44, GAP = 24;
  let out = '<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" style="color:var(--tech)"/></marker></defs>';
  stages.forEach(([title, sub, cls], i) => {
    const x = 18 + i * (W + GAP);
    out += '<rect class="node ' + cls + '" x="' + x + '" y="' + Y + '" width="' + W + '" height="' + H + '" rx="6"/>';
    out += '<text x="' + (x + 14) + '" y="' + (Y + 30) + '" style="font-size:13px;font-weight:600">' + esc(title) + '</text>';
    out += '<text x="' + (x + 14) + '" y="' + (Y + 52) + '" class="sub">' + esc(sub) + '</text>';
    if (i < stages.length - 1) {
      out += '<path class="flow" d="M' + (x + W) + ',' + (Y + H / 2) + ' L' + (x + W + GAP - 2) + ',' + (Y + H / 2) + '" marker-end="url(#arrow)"/>';
    }
  });
  out += '<path class="flow" d="M' + (18 + 4 * (W + GAP) + W / 2) + ',' + (Y + H) + ' C' + (18 + 4 * (W + GAP) + W / 2) + ',185 ' + (18 + W / 2) + ',185 ' + (18 + W / 2) + ',' + (Y + H + 2) + '" marker-end="url(#arrow)"/>';
  out += '<text x="530" y="196" text-anchor="middle" class="sub">Friday audit + claims-audit.mjs + verify-manifest.mjs keep every surface fresh</text>';
  $('archSvg').innerHTML = out;
})();

// Partner filter & SVG chart + table
let activeAction = 'all';
let activeCat = 'all';
function renderChips(el, values, getActive, onPick) {
  el.innerHTML = ['all', ...values].map((v) => '<button type="button" class="chip" data-val="' + esc(v) + '" aria-pressed="' + (v === getActive()) + '">' + esc(v) + '</button>').join('');
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    onPick(b.dataset.val);
    el.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.val === getActive())));
  });
}
renderChips($('actionChips'), ['enroll', 'watch', 'skip'], () => activeAction, (v) => { activeAction = v; drawPartners(); });
renderChips($('catChips'), [...new Set(DATA.partners.map((p) => p.category))].sort(), () => activeCat, (v) => { activeCat = v; drawPartners(); });

function drawPartners() {
  const rows = DATA.partners
    .filter((r) => (activeAction === 'all' || r.actionability === activeAction) && (activeCat === 'all' || r.category === activeCat))
    .slice()
    .sort((a, b) => b.usd12m - a.usd12m);

  if (!rows.length) {
    $('partnerChart').innerHTML = '<p class="muted">No partner rows match this filter.</p>';
    $('partnerTable').innerHTML = '';
    return;
  }

  const W = 1040, LW = 155, plotW = 490, rowH = 27, top = 28;
  const max = Math.max(100, Math.ceil(Math.max(...rows.map((r) => r.usd12m)) / 100) * 100);
  const H = top + rows.length * rowH + 12;
  let svg = '';
  for (let t = 0; t <= max; t += max / 4) {
    const x = LW + (t / max) * plotW;
    svg += '<line class="grid" x1="' + x + '" x2="' + x + '" y1="' + (top - 6) + '" y2="' + (H - 8) + '"/>';
    svg += '<text x="' + x + '" y="' + (top - 12) + '" text-anchor="middle" class="sub">$' + Math.round(t) + '</text>';
  }
  rows.forEach((r, i) => {
    const y = top + i * rowH;
    const barW = Math.max(3, (r.usd12m / max) * plotW);
    svg += '<text x="' + (LW - 10) + '" y="' + (y + 15) + '" text-anchor="end">' + esc(r.tool_name) + '</text>';
    svg += '<rect class="bar ' + esc(r.actionability) + '" x="' + LW + '" y="' + (y + 4) + '" width="' + barW + '" height="14" rx="2"/>';
    svg += '<text x="' + (LW + barW + 8) + '" y="' + (y + 15) + '" class="sub">$' + r.usd12m + ' · ' + esc(r.basis) + '</text>';
  });
  $('partnerChart').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" role="img" aria-label="Partner payout comparator chart">' + svg + '</svg>';

  $('partnerTable').innerHTML = '<table><thead><tr><th>Tool</th><th>Category</th><th>Action</th><th>Commission terms</th><th>Cookie</th><th>Non-affiliate alternative</th><th>Verified</th></tr></thead><tbody>' +
    rows.map((r) => '<tr>' +
      '<td><a href="' + esc(r.primary_source_url) + '" target="_blank" rel="noopener"><strong>' + esc(r.tool_name) + '</strong></a><br><span class="muted" style="font-size:11px">' + esc(r.network) + '</span></td>' +
      '<td class="mono">' + esc(r.category) + '</td>' +
      '<td><span class="pill ' + esc(r.actionability) + '">' + esc(r.actionability) + '</span></td>' +
      '<td>' + esc(r.commission_terms) + '<br><span class="muted" style="font-size:11px">' + esc(r.drift_risk_note) + '</span></td>' +
      '<td class="mono">' + esc(r.cookie_days) + (String(r.cookie_days).match(/^\\d+$/) ? 'd' : '') + '</td>' +
      '<td>' + esc(r.non_affiliate_alternative) + '</td>' +
      '<td class="mono">' + esc(r.verified_at) + '</td>' +
    '</tr>').join('') + '</tbody></table>';
}
drawPartners();

// Unit Economics Interactive Calculator (matches offer-economics.mjs)
(function initEconomics() {
  const presets = [
    ['core67', '$67 Core Desk'],
    ['studio99', '$99 Studio Kit'],
    ['pack39', '$39 Focused Pack'],
  ];
  let state = { ...DATA.economicsPresets.core67.inputs };

  $('presetChips').innerHTML = presets.map(([k, label]) =>
    '<button type="button" class="chip" data-preset="' + k + '" aria-pressed="' + (k === 'core67') + '">' + esc(label) + '</button>'
  ).join('');

  const fields = [
    ['unitPrice', 'Unit price (USD)', 19, 149, 1],
    ['unitCost', 'MoR + unit fulfillment cost (USD)', 0, 25, 0.5],
    ['refundRatePct', 'Refund reserve (%)', 0, 25, 0.5],
    ['monthlyVisits', 'Monthly qualified visits (assumed)', 200, 20000, 100],
    ['conversionRatePct', 'Visit-to-order conversion (%)', 0.2, 5, 0.1],
    ['monthlyGoal', 'Target monthly net contribution (USD)', 500, 10000, 100],
  ];

  $('calcInputs').innerHTML = fields.map(([key, label, min, max, step]) =>
    '<label class="field">' +
      '<span class="field-head"><span>' + esc(label) + '</span><span class="mono" id="val_' + key + '"></span></span>' +
      '<input id="in_' + key + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + state[key] + '">' +
    '</label>'
  ).join('');

  function compute(inp) {
    const netRev = roundCents(inp.unitPrice * (1 - inp.refundRatePct / 100));
    const netContrib = roundCents(netRev - inp.unitCost);
    const marginPct = roundCents((netContrib / inp.unitPrice) * 100);
    const salesGoal = netContrib > 0 ? Math.ceil(inp.monthlyGoal / netContrib) : 0;
    const visitsGoal = salesGoal > 0 ? Math.ceil(salesGoal / (inp.conversionRatePct / 100)) : 0;
    const makeScenario = (name, mult) => {
      const conv = roundCents(Math.min(100, inp.conversionRatePct * mult));
      const orders = Math.floor(inp.monthlyVisits * (conv / 100));
      const net = roundCents(orders * netContrib);
      const pct = inp.monthlyGoal > 0 ? roundCents((net / inp.monthlyGoal) * 100) : 100;
      return { name, conv, orders, net, pct };
    };
    return {
      netRev, netContrib, marginPct, salesGoal, visitsGoal,
      refundDrag: roundCents(inp.unitPrice * (inp.refundRatePct / 100)),
      scenarios: [makeScenario('Conservative (0.5x)', 0.5), makeScenario('Base (1.0x)', 1), makeScenario('Upside (1.5x)', 1.5)],
    };
  }

  function render() {
    for (const [key] of fields) {
      $('in_' + key).value = state[key];
      $('val_' + key).textContent = key.includes('Pct') ? state[key] + '%' : (key === 'monthlyVisits' ? Number(state[key]).toLocaleString('en-US') : usd(state[key]));
    }
    const r = compute(state);
    const wfRows = [
      ['Gross unit price', state.unitPrice, false, 'var(--tech)'],
      ['Refund reserve (' + state.refundRatePct + '%)', r.refundDrag, false, 'var(--money)'],
      ['MoR + delivery unit cost', state.unitCost, false, 'var(--warn)'],
      ['Net contribution per sale', r.netContrib, true, 'var(--impl)'],
    ];
    $('calcOutput').innerHTML =
      '<div class="kpi-strip">' +
        '<div class="kpi-box"><span class="eyebrow">Net / sale</span><b>' + usd(r.netContrib) + '</b><span class="muted" style="font-size:12px">' + r.marginPct.toFixed(1) + '% effective margin</span></div>' +
        '<div class="kpi-box"><span class="eyebrow">Orders for goal</span><b>' + r.salesGoal + '</b><span class="muted" style="font-size:12px">to clear ' + usd(state.monthlyGoal) + '</span></div>' +
        '<div class="kpi-box"><span class="eyebrow">Visits needed</span><b>' + r.visitsGoal.toLocaleString('en-US') + '</b><span class="muted" style="font-size:12px">at ' + state.conversionRatePct + '% conversion</span></div>' +
      '</div>' +
      '<div class="waterfall">' + wfRows.map(([label, val, keep, color]) =>
        '<div class="wrow"><div><div style="display:flex;justify-content:space-between;margin-bottom:3px"><span>' + esc(label) + '</span></div><div class="wtrack"><div class="wbar' + (keep ? ' keep' : '') + '" style="width:' + Math.max(0, Math.min(100, (val / state.unitPrice) * 100)) + '%;background:' + color + '"></div></div></div><span class="num" style="text-align:right">' + usd(val) + '</span></div>'
      ).join('') + '</div>' +
      '<div class="scenarios-grid">' + r.scenarios.map((s) =>
        '<div class="sc-card"><span class="eyebrow">' + esc(s.name) + '</span><b>' + usd(s.net) + '</b><span class="muted" style="font-size:12px">' + s.orders + ' orders at ' + s.conv + '% (' + s.pct + '% of goal)</span></div>'
      ).join('') + '</div>' +
      '<p class="muted" style="font-size:12px;margin-top:10px">Arithmetic scenario under explicit assumptions; not an income guarantee.</p>';
  }

  fields.forEach(([key]) => {
    $('in_' + key).addEventListener('input', (e) => {
      state[key] = Number(e.target.value);
      render();
    });
  });
  $('presetChips').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const preset = DATA.economicsPresets[b.dataset.preset];
    if (!preset) return;
    state = { ...preset.inputs };
    $('presetChips').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    render();
  });
  render();
})();

// Coding Tool Matrix with interactive rubric weights
(function initCodingMatrix() {
  const weights = { accuracy: 30, cost: 20, portability: 20, safety: 15, setup: 15 };
  const dims = [
    ['accuracy', 'Accuracy'],
    ['cost', 'Cost clarity'],
    ['portability', 'Portability'],
    ['safety', 'Safety bounds'],
    ['setup', 'Setup speed'],
  ];
  $('rubricSliders').innerHTML = dims.map(([k, label]) =>
    '<label class="field"><span class="field-head"><span>' + esc(label) + '</span><span class="mono" id="w_' + k + '">' + weights[k] + '%</span></span><input id="ws_' + k + '" type="range" min="0" max="60" step="5" value="' + weights[k] + '"></label>'
  ).join('');

  function renderTable() {
    const totalW = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
    const scored = DATA.codingTools.map((t) => {
      const raw = dims.reduce((acc, [k]) => acc + t.scores[k] * weights[k], 0);
      return { ...t, weighted: (raw / totalW).toFixed(2) };
    }).sort((a, b) => Number(b.weighted) - Number(a.weighted));

    $('codingTable').innerHTML = '<table><thead><tr><th>Tool</th><th>Surface &amp; license</th><th>Entry pricing</th><th>Instruction contract</th><th>Affiliate cash</th><th>Weighted (/5.00)</th></tr></thead><tbody>' +
      scored.map((t) => '<tr>' +
        '<td><a href="' + esc(t.sourceUrl) + '" target="_blank" rel="noopener"><strong>' + esc(t.name) + '</strong></a><br><span class="muted" style="font-size:11px">' + esc(t.vendor) + '</span></td>' +
        '<td>' + esc(t.surface) + '<br><span class="muted" style="font-size:11px">' + esc(t.license) + '</span></td>' +
        '<td>' + esc(t.entryPrice) + '</td>' +
        '<td class="mono" style="font-size:12px">' + esc(t.contract) + '</td>' +
        '<td>' + esc(t.affiliateCash) + '</td>' +
        '<td class="num"><strong>' + esc(t.weighted) + '</strong></td>' +
      '</tr>').join('') + '</tbody></table>';
  }
  dims.forEach(([k]) => {
    $('ws_' + k).addEventListener('input', (e) => {
      weights[k] = Number(e.target.value);
      $('w_' + k).textContent = weights[k] + '%';
      renderTable();
    });
  });
  renderTable();
})();

// Offer Ladder Board
$('ladderBoard').innerHTML = DATA.offerLadder.map((s) =>
  '<article class="card">' +
    '<span class="eyebrow">' + esc(s.stage) + '</span>' +
    '<h3>' + esc(s.price) + '</h3>' +
    '<p style="font-size:13px">' + esc(s.job) + '</p>' +
    '<p class="muted" style="font-size:12px"><strong>Ships:</strong> ' + esc(s.deliverables) + '</p>' +
    '<p class="muted" style="font-size:12px"><strong>Gate:</strong> ' + esc(s.gate) + '</p>' +
    '<p class="muted" style="font-size:12px;border-top:1px dashed var(--line);padding-top:8px"><strong>Kill rule:</strong> ' + esc(s.killRule) + '</p>' +
  '</article>'
).join('');
</script>
</body>
</html>
`
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  mkdirSync(DIST_DIR, { recursive: true })
  const html = buildAtlasHtml().replace(/\r\n/g, '\n')
  writeFileSync(ATLAS_OUT_PATH, html, 'utf8')
  process.stdout.write(`build-atlas: wrote ${ATLAS_OUT_PATH} (${Buffer.byteLength(html, 'utf8')} bytes)\n`)
}
