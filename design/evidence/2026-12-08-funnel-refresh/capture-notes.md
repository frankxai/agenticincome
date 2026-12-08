# Funnel refresh evidence, 2026-12-08

Author: Designer subagent, DeepSeek V4.1 Flash on opencode.
Worktree: `agenticincome-funnel-secrets`, branch `agent/antigravity/income-secrets-funnel`.
Scope: `/funnel` and `/funnel/upgrade` restyle and re-sequencing against the
signed field dossier language. Order state machine unchanged.

## Captures

All at `http://localhost:3140`, Chromium via Playwright 1.65.2.

| File | Viewport | What it shows |
|---|---|---|
| `funnel-1440-fold.png` | 1440 x 900 | `/funnel` above the fold: rail, hook, price, primary action |
| `funnel-390-fold.png` | 390 x 844 | `/funnel` above the fold with the fixed order bar |
| `funnel-addons-1440.png` | 1440 | Stream 02 shortlist: three offer rows plus the disclosure |
| `funnel-shortlist-390.png` | 390 | One-column shortlist rows with full-width add controls |
| `funnel-addons-390.png` | 390 | Stream picker and first shortlist row, bar showing the total |
| `funnel-receipt-1440.png` | 1440 | Preview order receipt with one-time total |
| `funnel-mobile-bar-390.png` | 390 | Bottom order bar after the summary section |
| `funnel-all-addons-390.png` | 390 | All nine packs and the bump selected, no horizontal overflow |
| `funnel-browse-all-1440.png` | 1440 | Browse all add-ons disclosure, including Vibe OS |
| `funnel-other-assets-1440.png` | 1440 | Other assets, labelled not part of this order |`n| `funnel-other-assets-390.png` | 390 | Other assets on the phone, one column |
| `funnel-section-field-note-1440.png` | 1440 | Field note section |
| `funnel-section-mechanism-1440.png` | 1440 | Five chapter parts |
| `funnel-section-limits-1440.png` | 1440 | Scarcity section |
| `funnel-section-questions-1440.png` | 1440 | Twelve objections and closing CTA |
| `upgrade-1440-fold.png` | 1440 | `/funnel/upgrade` above the fold, catalogue sum |
| `upgrade-suite-1440.png` | 1440 | Suite decision: what changes against the selection plus arithmetic |
| `upgrade-final-docket-1440.png` | 1440 | One-time and monthly totals kept apart |
| `upgrade-390-fold.png` | 390 | Upgrade above the fold with the bar |
| `upgrade-decision-390.png` | 390 | Suite decision buttons, equal size |
| `upgrade-downsell-1440.png` | 1440 | Downsell replaces the suite region, heading focused |
| `upgrade-downsell-sheet-1440.png` | 1440 | The downsell document itself |
| `upgrade-downsell-390.png` | 390 | Downsell after an explicit decline, focused heading, bar total |
| `upgrade-continuity-1440.png` | 1440 | Continuity row, `$19/month` beside the control |
| `upgrade-continuity-390.png` | 390 | Continuity row at 390 |
| `upgrade-scope-1440.png` | 1440 | Sprint interest outside the order total |
| `upgrade-scope-390.png` | 390 | Scope conversation at 390 |
| `upgrade-final-docket-390.png` | 390 | Two totals on the phone summary |

`capture-log.txt` records the measured checks: one progress rail with one
`aria-current="step"`, no second stepper, 3 visible shortlist rows, arithmetic
lines, equal accept/decline button boxes (326 x 52 at desktop), focus on the
downsell heading after decline, polite announcement text, `$19/month` beside
the continuity control, no horizontal overflow at 390, 48px bar action, and no
button, link, or label target under 44px in the audited mobile views. The native
checkbox is 18px visually inside a label whose tap area is over 44px.

## Not run

- No production build capture. Captures use `next dev`, with the dev indicator
  hidden for the shots.
- No screen-reader session on real hardware. The focus move and live region are
  asserted from the DOM.
- Reduced motion is handled in CSS (`prefers-reduced-motion` disables the only
  transitions added), but no reduced-motion capture is included.
- Safe-area padding resolves to 0 in this browser because `app/layout.tsx`
  does not export `viewportFit: 'cover'`; that file is outside this lane.

## Cross-lane sighting

`components/Footer.tsx` still renders the link label "Value Ladder Funnel".
That is the one copywriting-recipe label still visible on the public surface.
The file is outside this lane and was left untouched.

## Logic notes

- The order state machine exposes `decideOto1(state, 'accepted' | 'declined')`
  but no transition back to `pending`. Once the suite is declined, the downsell
  replaces the suite region as required, and there is no control that reopens
  the suite. The page does not promise one. Reopening the suite would need a new
  adapter transition, so it is reported rather than added.
- The CTA ladder in the copy deck sends "Continue with just the playbook"
  straight to `/funnel/fulfillment`. The brief places the continuity row after
  the bundle decision, so that control records the decline and leaves the
  continuity row and the final continue in place. That is a two-click exit for
  the downsell decline, by design of the placement requirement.
- The internal analytics event name `checkout_click` remains in the client
  source because the existing allowlist and regression test depend on it. It is
  never rendered; every visible checkout label now reads "Preview order",
  "No payment recorded", or "Checkout is not connected".

