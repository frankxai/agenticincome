# AgenticIncome Agent Contract

## Scope

- Public commercial site for `agenticincome.ai`.
- Primary model: scoped Agent-as-a-Service implementation.
- Supporting models: digital products, open-source distribution, and disclosed editorial/affiliate research.
- Production promotion, domain changes, checkout activation, and customer promises remain human-gated.

## Frontier Experience Constitution

Before work on interfaces, editorial experiences, or brand and media assets, read the [Frontier Experience Constitution](https://github.com/Starlight-Intelligence/starlight-design-intelligence/blob/e25fab4c5a0dac2ea8c7b91e9397972f5af4b454/portfolio/frontier-experience-constitution.md) and record the revision in the handoff. Resolve the owning product, Figma, brand pack, and VIS authorities for the change. Hold generation and release of owned identity when its source or approval is unresolved. Apply the repository's existing checks and attach the workflow, responsive, provenance, and independent review evidence the constitution requires.

## Marketing brief: read before public copy or page work

Current brief: https://github.com/Starlight-Intelligence/starlight-design-intelligence/blob/main/brand-packs/agentic-income/PRODUCT-MARKETING.md

It names the buyer, the one action per page, three leading sites to compare with, and wording Frank has rejected.

- Open https://agenticincome.ai first. The live site and this repo's release records decide what exists, what is open and what it costs. The brief can lag behind them.
- For the buyer, the positioning and rejected wording, the brief leads over older notes in this repo. For tone, keep the Public Language section below.
- The scope, the disclosure rules in `CLAUDE.md` and the human gates in this repo still apply.
- Sample headlines, in the brief or anywhere else in the brand pack, are candidates. Never publish one as approved copy.
- A new headline says what the reader gets. Proof sits beside it and is never the headline. No question headlines, riddles or invented scenarios.
- This section covers new and requested work. It is not a reason to rewrite a page Frank has approved. If a live page breaks the brief, report it.
- If the brief will not open, work from this repo's own voice files and the live site, and say so in the PR.
- Name the brief's commit in the handoff and in any delegated task.

## Before Editing

1. Read `DESIGN.md`, `TASTE.md`, `SYSTEM.md`, and `SKILL.md`.
2. For public UI work, read the estate Premium Web OS and run the Agent Visual Warmup Protocol.
3. Create or update `design/PAGE_SPEC.md`, `design/SCENE_BRIEF.md`, and `design/design-loop-evidence.json`.
4. Preserve unrelated work and use an isolated branch/worktree.

## Public Language

- Lead with customer jobs, implementation scope, proof, and ownership.
- Do not expose queue, swarm, harness, operator, internal tier, environment, or coordination language.
- Do not invent revenue, customer, capacity, performance, or outcome claims.
- State honestly when checkout, intake, analytics, or fulfillment is not connected.

## Quality Gates

```powershell
pnpm install --frozen-lockfile
pnpm run type-check
pnpm run links:check:static
pnpm run build
```

For visual work, inspect desktop, mobile, and reduced-motion output and validate the design evidence manifest.

## Deployment

- Use Vercel native Git integration only.
- Push one coherent branch and verify one preview deployment.
- Never promote to production or mutate domains without explicit approval.

## Skill spine

Four owned skills are canonical. Read on demand, never inlined.

- `ambition` - sizes the work before any work starts.
- `spec-spine` - the only spec entry point; acceptance criteria a stranger can check.
- `outside-judge` - the only authority on done; rung 1 (reading the diff) is not evidence.
- `agent-loop` - PLAN -> BUILD -> VERIFY -> RECORD with a state file at `.loop/<slug>.md`.

Ambition raises the standard, not the permissions. Money, credentials, publish and delete stay with Frank. Merge follows whatever this
repository's own contract says: where it grants an autonomous merge, route it through
`skills/merge-steward/SKILL.md`; where it does not, escalate.
