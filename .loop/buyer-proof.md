# Buyer proof
goal: A technical writer can challenge a paid recommendation or catch a missing disclosure and take a decision away before paying.
judge: Chromium exercise at 390, 768 and 1440 plus production build and repository checks.
units:
- [x] Inspect live offers, compare public substitutes and capture #243 at three widths.
- [x] Change the result, handle a tie, hold a claim, export and reset.
- [ ] Evaluate exact revision externally.
decisions: Stack on #243 to keep the private boundary. Keep paid upgrade candidates outside public commits.
next: Request a second-provider review for this draft.

## Simulated buyer objections and resulting changes

1. “I can move a slider but lose the result.” Added editable Markdown export with disclosure and stop threshold. Replaced untested install and instant-delivery promises.
2. “Why test an offer if both tools tied?” Added a tie branch, evidence hold and reset. Linked the free MIT alternative.
3. “Three buttons fill my phone and the scan has no version.” Shortened secondary actions, named the scanner version and made the paid incentive explicit. Added regression tests.

Public scanner reproduction on 2026-12-21 with Node 24.22.3 and the strict flag at [ba404c3](https://github.com/frankxai/agentic-business-os/tree/ba404c30d0d3aff49586a1257b2e441f005aaf6e/packs/claims-guard-pack). A two-line document containing a Tool guide heading and a Get this tool link to https://example.com/?affiliate=sponsor passed all five checks without visible disclosure. Adding Guaranteed income. and changing the parameter to ref produced FAIL. Removing the guarantee and stating the commission before the ref link produced PASS. The example reproduces a recorded outcome without running a scanner in the browser.

## Same-provider review

At 355c3b9, the reviewer caught a reversed link and disclosure in the export and a stale result when scripts were disabled. Put disclosure first, leave held links inactive and disable controls until hydration. Independent provider review is still open.

## File inspection

An automated contrast check found line numbers at 2.35 to 1. Use full muted ink for line numbers and hide them from assistive narration. Point every tab at the shared excerpt panel and make that panel focusable. Allow long names to wrap.

## External review of 964a5d7

Grok via Claude Code identified a possible version mismatch. Fetched the public manifest and confirmed the scanner bytes at the pinned commit, then reran the three inputs. See docs/evidence/offer-trials. Distinguished the planned package from the free tool, removed unsupported support and exact content promises, corrected the generated fit copy and attached the anchor before requesting downloads. Added price, gating and provenance regression checks.
