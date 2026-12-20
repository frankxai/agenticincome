# Agent Team Pro - Product Specification

- **Product ID:** `agent-team-pro`
- **Version:** `0.1.0`
- **Price:** `$129` one-time (packaged edition, 12 months of updates; checkout gated pending Polar upload)
- **Upstream Source:** original Agentic Income operating templates, commit `ad0e443f0002d2e9d3f1e8f90126f71e12107fa9` (`products/agent-team-pro/payload/`)
- **Delivery Path:** `/delivery/agent-team-pro`
- **Packaged Archive:** `products/agent-team-pro/release/agent-team-pro-v0.1.0.zip` (9 files)
- **Checksums:** `products/agent-team-pro/MANIFEST.json` (per-file and archive SHA-256)

## Included Files (exactly the archived payload)

- `00-README.md`: what the team is, install steps and licence boundaries.
- `agents/orchestrator.md`, `agents/maker.md`, `agents/reviewer.md`, `agents/verifier.md`: four bounded role contracts with the maker-is-not-checker rule.
- `workflows/plan-build-verify-record.md`: four-gate delivery flow with exit criteria and stop conditions.
- `loops/daily-shipping-loop.md`: one-slice-per-day loop with a state file that survives context resets.
- `evals/review-rubric.md` and `evals/evidence-ladder.md`: five-axis verdict rubric and evidence rungs 0 to 5.

## Verification

```bash
node scripts/package-pack.mjs --check
```

## Boundaries

Plain Markdown with no hosted service, no credentials and no runtime dependency. Money, credentials, publishing, merging and deletion stay human-gated. No income or outcome is promised; the package supplies operating templates only.
