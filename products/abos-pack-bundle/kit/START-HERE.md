# Agentic Business OS packs

Four sets of plain text files and small scripts for Claude Code, Codex and similar tools. Each folder works on its own.

| Folder | What it does |
|---|---|
| `claims-guard-pack` | Checks a page for risky promises and numbers with no source |
| `business-intelligence-pack` | Keeps decisions, offers and tool costs in one place |
| `design-contract-pack` | Writes down how your pages should look, so every tool follows it |
| `weekly-rhythm-pack` | Plans Monday and reviews Friday, with at most three things a week |

## Start

- **Claude.ai:** upload one folder's `SKILL.md` to a project.
- **Claude Code, Codex or Cursor:** put a folder in your project's skills folder.
- **GitHub:** put the `claims-guard-pack` folder at the top of your repository and copy `claims-guard-pack/ci/claims-guard.yml` to `.github/workflows/`. It checks the `content` and `docs` folders. Change those two names if your pages are somewhere else.
- **On your computer:** the scripts need Node 20 or newer. Nothing else is installed.

```bash
node claims-guard-pack/scripts/claims-guard.mjs path/to/your-page.md
```

Check that every file arrived intact:

```bash
node scripts/abos-check.mjs --verify-manifest
```

Free under the MIT licence. Source: https://github.com/frankxai/agentic-business-os
