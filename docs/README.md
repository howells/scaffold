---
title: "Overview"
description: "Howells defaults for repo shape, stack, package boundaries, agent workflow, and launch checks."
---

# New project docs

These are the current Howells project defaults:

- Patternmode as the starting point for UI: theme, `@howells/motion`, and `@patternmode/*` components
- native coding-assistant workflows plus the independent skills collection in `~/Sites/skills`
- `@howells/lint` (v4+) for pinned Oxlint/Oxfmt linting and formatting, with plain `husky` + `lint-staged` for format-only commits
- `@howells/typescript-config` for thin, explicit tsconfig presets
- `@howells/envy` for typed env parsing and provider env checks
- `@howells/neon` for hardened Drizzle + Neon Postgres access
- OpenRouter (repo-local `models.ts` + OpenRouter Decisions API), `@howells/fieldwork` for web search/crawl/parse, `howells/motif` for image/media generation, Mastra + `toolpick` in `packages/mastra` for multi-step agents, and `packages/mcp` only for standalone read-only servers
- light native Vercel builds on `main` (previews off by default, zero-cost ignore gates in monorepos), Railway for workers, and GitHub Actions strictly for npm OIDC publishing
- conservative Turborepo defaults (`cache: false`) and bounded local test runners

## Defaults

- **Repo shape:** `pnpm` monorepo (`apps/*`, `packages/*`), or a single-package repo when one concern fits
- **UI stack:** Next.js 16 App Router, React 19, Tailwind CSS v4, Base UI (`@base-ui/react`), Patternmode theme and components; unified `radix-ui` is the deliberate opt-out
- **Lint & format:** `@howells/lint` Oxlint/Oxfmt lane (`.ts` config); format-only `husky` + `lint-staged` pre-commit hook
- **Data & auth:** Drizzle + Neon via `@howells/neon`, WorkOS auth, narrowest typed API seam (`tRPC` opt-in), React Query for client server-state
- **AI stack:** repo-local `models.ts` over OpenRouter (including embeddings), OpenRouter Decisions for bounded judgments, `@howells/fieldwork`, Motif, Mastra + `toolpick` in `packages/mastra`
- **Deploy & CI:** light native Vercel builds on `main`; GitHub Actions only for npm publishing

## Sections

- [Principles](./principles.md)
- [Getting Started](./getting-started.md)
- [Stack Decisions](./reference/stack-decisions.md)
- [Stack in Practice](./reference/stack-in-practice.md)
- [Architecture Defaults](./reference/architecture-defaults.md)
- [Repo Archetypes](./reference/repo-archetypes.md)
- [Package Boundaries](./reference/package-boundaries.md)
- [Deployment Defaults](./reference/deployment-defaults.md)
- [npm Publishing](./reference/npm-publishing.md)
- [Neon](./reference/neon.md)
- [Default Dependencies](./reference/default-dependencies.md)
- [Config Snippets](./reference/config-snippets.md)
- [package.json: Scripts and Versions](./reference/package-scripts.md)
- [UI Projects](./reference/ui-projects.md)
- [Shared Package Candidates](./reference/shared-package-candidates.md)
- [Agent Workflow](./reference/agent-workflow.md)
- [Development Skills](./reference/development-skills.md)
- [Checkout Coordination](./reference/worktree-coordination.md)
- [Agentic Development](./reference/agentic-development.md)
- [Launch Checklist](./reference/launch-checklist.md)

## Agent skill

The Project Docs are the source of truth. The installable skill at `skills/scaffold` is a distribution surface that routes coding assistants through these docs without loading every reference at once.

## What this standard optimises for

- Low config drift across active repos
- Fast project setup without re-deciding toolchain basics
- Correctness over cleverness
- Shared UI primitives without flattening project identity
- Short agent instructions that prevent ambiguity and drift
- Reusable skills that stay independent when they solve cross-repo agent problems
