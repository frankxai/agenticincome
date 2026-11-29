# Contributing to AgenticIncome

Thanks for helping. This repository is the public commercial site for
[agenticincome.ai](https://agenticincome.ai) and its governed reference implementation. Read
[`AGENTS.md`](AGENTS.md) and [`SYSTEM.md`](SYSTEM.md) before you change behaviour: they carry the
contract this repository is held to.

## Ground rules

- **Claims stay checkable.** Do not invent revenue, customer, capacity, performance, or outcome
  figures. State honestly when checkout, intake, analytics, or fulfilment is not connected.
- **No secrets.** Never commit tokens, keys, customer data, or `.env` files. `.env.example` documents
  the expected variables; real values stay out of the repository.
- **Human-gated surfaces stay human-gated.** Production promotion, domain changes, checkout
  activation, and customer promises are not agent or contributor decisions.
- **Independent review.** Wherever an independent reviewer is available, the person who wrote a
  change does not approve it. Interface work additionally needs the independent review evidence the
  Frontier Experience Constitution requires (`AGENTS.md`).
- **Answer every AI review finding.** The `Review Gate` check passes only when each finding on a pull
  request has been fixed in this pull request or declined with a reason.

## Setup

Node.js 24 and pnpm 11.5.0 match CI.

```bash
pnpm install --frozen-lockfile
```

## Gates

Run the repository gates before you ask for review. This is the same command CI runs:

```bash
pnpm run merge:gate
```

It chains `lint`, `test`, `type-check`, `links:check:static`, `verify:public`, and `build`. The
governance self-test is separate:

```bash
pnpm run test:governance
```

For visual work, inspect desktop, mobile, and reduced-motion output and validate the design evidence
manifest described in `AGENTS.md`.

## Pull requests

1. Branch from `main` and keep one coherent change per branch.
2. Open the pull request as a **draft** and fill in the template's Intent, Change, and Evidence
   sections. Keep it draft until the required gates are green.
3. If you touch a protected surface (`.github/protected-surfaces.json`: the homepage and the offer
   and checkout surfaces), fill in the Surface change brief from the pull request template. Text left
   inside the template's HTML comment is ignored by the Surface Guard check. A `rearchitect` change
   also needs the maintainer's `surface-approved` label, and a new commit withdraws that approval.
4. Leave the pull request marked ready only when checks pass. Do not tag an unmerged branch.

## Public tooling

Contributions to the MCP surface must keep the published contract intact. The server exposes
**17 tools** over Streamable HTTP at `https://www.agenticincome.ai/api/mcp`; discovery lives at
`public/.well-known/mcp.json` and the contract is pinned by the MCP test suite. Changing what a tool
returns or how many exist is a public-contract change, not a refactor.

## Licence

Contributions are accepted under the [MIT Licence](LICENSE).
