# Delivery refresh evidence, 2026-12-08

Author: OpenCode subagent, model `vercel/deepseek/deepseek-v4.1-flash`.
Branch `agent/antigravity/income-secrets-funnel`, base revision `6ff432f`, working tree uncommitted.
Slice: `/funnel/fulfillment`, `/catalog`, footer labels, root viewport.
Review state: **visual capture not done**. Gates and static checks only. See "Why there are no images".

## Captures requested and not produced

| # | Shot | Viewport | How |
|---|---|---|---|
| 1 | Fulfillment header | 1440x900, 390x844 | `/funnel/fulfillment?order=<token>` top of page |
| 2 | Reader two-pane | 1440x900 | scroll to `#reader-heading`; index left, 68ch page right |
| 3 | Order record | 1440x900 | the paper block directly under the hero |
| 4 | Catalog ledger | 1440x900 | `/catalog` from the filter row down |
| 5 | Catalog expanded detail | 1440x900 | `/catalog`, `Inspect` on *Claims Guard Pack* (has both a parent bundle and a standalone relationship) |
| 6 | Mobile filter state | 390x844 | `/catalog?stream=free&price=free`, `Filters` disclosure open |

## Why there are no images

Every browser path on this machine failed one gate, checked in this order:

1. `browser-fleet status` returned `freeGb=6.4`, `agentCap=0`. A local seat opens at 8.5 GB free and a
   team Chrome at 12.5 GB.
2. `browser-fleet route income http://127.0.0.1:3247/catalog` returned `decision=hold-cloud` with
   "Local cap is full and this host is not ours. Next paid hour is Browser Use at $0.02. Re-run with
   -AllowPaid". No cloud account is connected, so that recipe cannot run unattended.
3. `browse status` printed `FATAL: gstack browse binary not found`. The shared QA Chromium is not
   installed at `~/.claude/skills/gstack/browse`, `~/.codex/skills/gstack/browse` or the hermes copy.
4. The BrowserOS neo MCP at `127.0.0.1:9010` is not running: `ECONNREFUSED`. Starting it is an agent
   browser launch, blocked by `agentCap=0`.
5. Launching Chrome or Edge directly was refused by the guard: "agent browsers launch only through
   browser-fleet, into `.starlight\browsers\<team>`".

Nothing was worked around. To produce the six shots, run them on a machine where
`browser-fleet status` shows `freeGb >= 8.5` and either the gstack `browse` binary or BrowserOS neo is
installed, then screenshot the selectors named above at 1440x900 and 390x844.

## What was verified instead

- `tsc --noEmit` exit 0, `pnpm lint` exit 0, `pnpm build` exit 0, `node --test
  tests/copy-claims.test.mjs` 5 pass / 0 fail (`static-checks.txt` section 8).
- Root viewport now exports `viewportFit: 'cover'` with `width`, `initialScale` and `maximumScale: 5`
  (`app/layout.tsx:33-36`), so the three `env(safe-area-inset-*)` paddings in `dossier.module.css`
  resolve instead of collapsing to 0.
- Served HTML snapshots for both routes are in this folder. They were taken from the build one copy
  edit before the final one; the fallback shell they document did not change. They show the
  client-render boundary: both views read `useSearchParams` inside `Suspense`, so the first paint is
  the fallback line. That is the pattern the two files already used before this slice, and it is why a
  capture needed a real browser rather than a fetch.
- Layout was reviewed by reading the CSS at 375, 390, 768 and 1440. The three fixed-width risks are
  scoped to their breakpoints: the 280px reader index exists only at `min-width: 1024px`, the catalog
  action column (12.5rem) only at `min-width: 900px`, and the selection bar puts its count above a
  full-width action row under 561px with `104px + safe-area` of body padding while anything is held.
- Overflow, tap-target and hover behaviour were **not** measured. Treat the mobile shots as unverified
  until they exist.

## Known out-of-lane finding

`app/page.tsx:475` still renders "Open the Value Ladder funnel". The footer was described as the last
surface carrying that recipe label; the homepage CTA is not in this slice's file set, so it was left
alone and is reported rather than edited.

## Environment note

`pnpm start` servers from earlier probes are still listening on 3242, 3243, 3245, 3246 and 3247 in this
worktree. All but 3247 serve superseded builds. Process termination is blocked for this agent ("direct
PID termination has no verified owner"), so they were left running rather than killed.
