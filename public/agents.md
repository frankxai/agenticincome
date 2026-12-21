# Agentic Income — Agent Operating Guide

Canonical host: `https://www.agenticincome.ai`
Author: Frank Riemer

Agentic Income is an operator workbench for testing income offers, reviewing partner economics, and auditing affiliate/margin assumptions with an agent team. We never promise income; every dated figure links to its verification source.

## Live Machine Discovery

- MCP endpoint (`streamable-http`, 17 read/draft tools): `https://www.agenticincome.ai/api/mcp`
- MCP manifest: `https://www.agenticincome.ai/.well-known/mcp.json`
- Agent discovery manifest: `https://www.agenticincome.ai/.well-known/agent.json`
- AI catalog: `https://www.agenticincome.ai/.well-known/ai-catalog.json`
- Compact guide: `https://www.agenticincome.ai/llms.txt`
- Expanded guide: `https://www.agenticincome.ai/llms-full.txt`
- OpenAPI contract: `https://www.agenticincome.ai/economics.openapi.json`

## Available Public Surfaces & Product Boundaries

- Free on-site tools today: interactive MCP tools (`/mcp`), offer-brief workbench (`/workbench/offer-brief`), quote-review calculator (`/workbench/quote-review`), and the free Starter Kit (`/downloads/agentic-income-starter-kit.md`).
- Paid offers (`/offers`, `/offers/blueprint`) stay fail-closed and gated until live checkout is explicitly released; agents must never simulate or confirm purchases.
- External actions, affiliate signups, and spend remain human-gated.
- Affiliate disclosure: some partner links route via `go.agenticincome.ai` and Agentic Income may earn a commission. The honest technical pick wins regardless of payout status.
