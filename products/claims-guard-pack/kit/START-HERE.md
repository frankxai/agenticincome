# Claims Guard

Checks a sales page for risky promises, numbers with no source, stock phrases and missing links. It reports what it finds. You decide what to change.

## Check a page

You need Node 20 or newer. Nothing else is installed.

```bash
node scripts/claims-guard.mjs path/to/your-page.md
```

Try it on the page written to fail:

```bash
node scripts/claims-guard.mjs fixtures/failing-launch-page.md
```

## Use it with an AI tool

- **Claude.ai:** upload `SKILL.md` to a project and ask it to check your page.
- **Claude Code, Codex or Cursor:** put this folder in your project's skills folder.
- **GitHub:** copy `ci/claims-guard.yml` to check every change.

It is an editing check and not legal advice. A pass does not prove a page is compliant.

Free under the MIT licence. Source: https://github.com/frankxai/agentic-business-os
