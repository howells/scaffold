---
title: "Shared package candidates"
description: "Which shared packages are established, which stay repo-local, and when to extract one."
---

# Shared package candidates

Separate established shared packages from patterns that belong inside individual repos.

## Established packages

Treat these as canonical shared packages:

- `@howells/lint` — pinned Oxlint/Oxfmt, Ultracite, and React Doctor presets (v4+)
- `@howells/typescript-config` — explicit thin tsconfig presets
- `@howells/envy` — typed env parsing, lint helpers, and provider env preflight checks
- `@howells/neon` — hardened Neon HTTP/pool Drizzle clients, `drizzle-kit` direct-URL guard, and lint rule against WebSocket pools
- `@howells/boundaries` — mechanical workspace dependency-direction checks
- `@howells/fieldwork-sdk` — web search, crawling, extraction and document parsing in code. The MCP server ships as `@howells/fieldwork-mcp`.
- `@howells/motif-sdk` & `@howells/motif-cli` — fal.ai image generation, editing, media utilities, cost estimates, and agent-facing CLI
- `@howells/motion` — shared durations, easings, springs, and presets
- `@howells/hairline` — engraved-style React chart library
- `@patternmode/*` — Patternmode UI patterns (`stacksheet`, `aperto`, `datagrid`, `filters`, `scrollframe`, `deck`, `swatch`, `verge`, `tags`, `status`, `thumbnail`, `system`, etc.)

## Public alternatives

A project outside the Howells repos can use these instead:

| House package | Use |
| --- | --- |
| `@howells/lint` | `ultracite` (`npx ultracite@latest init`) |
| `@howells/typescript-config` | `@tsconfig/strictest` |
| `@howells/envy` | `@t3-oss/env-core` or `@t3-oss/env-nextjs` |
| `@howells/neon` | `@neondatabase/serverless` with `drizzle-orm` |
| `@howells/fieldwork-sdk` | A provider's own SDK, such as Exa or Firecrawl |
| `@howells/motif-sdk` | `@fal-ai/client` |
| `@howells/hairline` | `recharts` |

## Retired / do not adopt for new work

- `@howells/ai` — replaced by a repo-local `models.ts` (see [ADR 0003](../adr/0003-model-choice-is-repo-local.md))
- `@howells/husky` — replaced by plain `husky` + `lint-staged`
- `@howells/mastra` (and `@howells/neon/mastra`) — retiring; keep Mastra wiring directly in repo-local `packages/mastra`
- `@howells/envelope` — unmaintained; call models through OpenRouter
- `@howells/stow-server` and `@howells/stow-next` — their source left Stow on 29 October 2026; use `files-sdk`
- `@howells/stacksheet` — renamed `@patternmode/stacksheet`

## Keep repo-local

These encode product boundaries, not cross-repo standards:

- `models.ts` (each repo owns its model picks, request settings, and benchmark JSDoc)
- `packages/env` (repo-local schema built on `@howells/envy`)
- `packages/db`, `packages/auth`, `packages/trpc`, and domain packages
- `packages/mastra` (product-specific agents, tools, prompts, workflows, and `toolpick` indices)
- simple `vaul` drawer wrappers (keep in repo-local `packages/ui`; use `@patternmode/stacksheet` once a flow becomes stacked)

## Standardisation order

When aligning an existing repo, apply shared packages in this order:

1. `@howells/lint` and `@howells/typescript-config`
2. `@howells/envy` for `packages/env` and `@howells/neon` for `packages/db`
3. Repo-local `models.ts` over OpenRouter (plus OpenRouter Decisions for bounded judgments)
4. `@howells/fieldwork-sdk` for web search/crawl/extract/parse and `howells/motif` for image/media generation
5. Patternmode theme, `@howells/motion`, and matching `@patternmode/*` packages instead of local copies
