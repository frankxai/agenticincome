# Agent Team Pro

A plain-text operating team for one person or a small product team running AI coding agents. It gives you four bounded roles, three joint workflows and one weekly loop so agents can plan, build, review and record work without crossing human decision gates.

## What is inside

- `agents/orchestrator.md` - scopes one slice, assigns roles and keeps the loop state file current.
- `agents/maker.md` - implements the slice on a branch, produces evidence, never approves its own work.
- `agents/reviewer.md` - adversarial review of a change against acceptance criteria and the evidence ladder.
- `agents/verifier.md` - independent acceptance run: tests, commands, reproduction, measurements.
- `workflows/plan-build-verify-record.md` - the four-gate delivery flow with exit criteria and stop conditions.
- `loops/daily-shipping-loop.md` - one-slice-per-day loop with a state file that survives context resets.
- `evals/review-rubric.md` - five-axis rubric and SHIP / FIX / DO-NOT-SHIP verdicts.
- `evals/evidence-ladder.md` - evidence rungs 0 to 5, why reading a diff is not proof, and required gap statements.

## Install

1. Copy `agents/` into your repository's agent or skill folder (`.claude/agents/`, `.codex/`, `.opencode/` or any folder your tool reads).
2. Copy `workflows/`, `loops/` and `evals/` into the repository root docs or `.agent/` folder.
3. Open `workflows/plan-build-verify-record.md`, replace the example slice with your first task and run the loop.

## Licence and boundaries

Personal licence for your own business. You may adapt the files for your own work; do not resell or redistribute the packaged edition. The package is plain Markdown with no hosted service, no credentials and no runtime dependency. It does not include model access, execute commands, or approve spend, credentials, publishing, merges or deletion: those remain with a human in your own tools.
