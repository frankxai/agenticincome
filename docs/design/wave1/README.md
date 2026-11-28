# Wave 1: agenticincome.ai partner economics board

Author: OpenCode (DeepSeek V4.1 Flash), 2026-11-28
Branch: `agent/opencode/econ-bars` from `origin/main` (`3cdcbfb`)
Surface: homepage, the partner economics table (14 rows)
Status: preview only. Production promotion, checkout and customer promises stay human-gated.

## What changed

Every partner row printed a commission string and a cookie window. Each row now also draws them: one
SVG with two tracks, the gold track is the commission percentage of a sale (0-100%), the accent track
is the attribution window in days (0-120).

The rule the code follows, so nothing is illustratively invented:

- The percentage is parsed from the row's own `commission` string, first `%` match, capped at 100.
- A row that publishes a flat or seller-set rate ("$25 flat per new subscription", "Seller-set per
  product") has no percentage, so the commission track renders as a hollow dashed rule instead of a
  filled bar.
- A row with no published window ("not published") gets a hollow dashed track on the cookie row.
- Both numbers stay printed in their own columns; the graphic is `aria-hidden` and adds no claim.

| | before | after |
|---|---|---|
| homepage word count | 1251 | 1251 |
| `<svg>` elements | 7 | 21 |
| words per visual | 179 | 60 |

## Why not glass

This repo's scene language is a dark stage with a terminal and data sheets already carrying the
opening. The partner board is a ledger; the honest visual for a ledger is a scale, not a pane. The
bars reuse the board's own gold and accent tokens.

## Evidence

- `before/` production at 1440x900 and 390x844; `after/` the identical local build of this branch.
- `after/board-desktop.png` is the partner section at 2x so the tracks can be inspected.
- Counts from the served HTML with tags stripped; `sr-only` excluded.
- The table keeps its `overflow-x-auto` region and 820px minimum, so the 390 layout scrolls the board
  rather than crushing the tracks.

## Gates

- `tsc --noEmit` -> exit 0
- `eslint . --max-warnings=0` -> exit 0
- `node scripts/check-internal-links.mjs` -> internal links look good
- `node --test tests/*.test.mjs` -> 1 failure, `tests/waitlist-route.test.mjs`, pre-existing:
  `ERR_MODULE_NOT_FOUND lib/demand-capture/store` from `lib/demand-capture/handler.ts`. The file
  exists; the test's alias hook does not resolve the extensionless import. Untouched by this change.
- `next build` not run locally: machine PP hold. The Vercel build is the build.

## Next increment on this surface

The route cards (services / products / systems) still carry four prose fields each. Their next
visual is a three-row commitment strip only if a numeric field exists per route; today it does not,
so it would be invention.
