# Security Policy

## Supported versions

This repository ships a continuously deployed site and an MCP server. Security fixes land on `main`
and are released from it. There are no separately maintained version branches.

## Reporting a vulnerability

Do not open a public issue for a security problem. Public disclosure before a fix puts users at risk.

Report privately through one of these channels:

1. **GitHub Security Advisories.** Open the repository's **Security** tab and use **Report a
   vulnerability** to start a private advisory.
2. **Private maintainer contact.** If advisory reporting is not available to you, contact the
   maintainers through the FrankX organization at <https://github.com/frankxai>.

Please include the affected path or endpoint, the impact you believe it has, and the smallest
reproduction you can share. Do not include live credentials or third-party personal data.

## What to expect

- We will acknowledge a report and confirm whether we can reproduce it.
- We will keep the discussion private until a fix is available.
- We will credit you in the advisory unless you ask us not to.

## Scope

In scope:

- The Next.js application in `app/` and its API routes, including `app/api/checkout/` and `/api/mcp`.
- The MCP server surface at `https://www.agenticincome.ai/api/mcp` and its discovery document.
- The Cloudflare Worker scaffold in `cloudflare/mcp-edge/`.
- Repository governance surfaces: `.github/workflows/`, `.github/scripts/`, and
  `.github/protected-surfaces.json`.

Out of scope:

- Findings that require a compromised maintainer account or physical access.
- Volumetric denial of service.
- Reports about the content of third-party sites linked from the knowledge base.

## Handling secrets

This repository holds no secrets. Configuration is documented in `.env.example`; real values are
supplied by the deployment environment. If you believe a credential has been committed, report it
privately using the channels above so it can be rotated before it is discussed in public. Secret
scanning and push protection are not enabled on this repository, so a report is the fastest path.
