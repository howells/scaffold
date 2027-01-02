---
title: "Getting started"
description: "Set up a repo, choose its archetype, wire config, enforce boundaries, and record deviations."
---

# Getting started

Use this sequence when creating a new repo. These defaults are tuned for TypeScript, UI, data, agent, and package work; do not let legacy PHP/Craft dependencies shape a new repo.

## 1. Choose the repo shape

Pick the archetype first from [Repo Archetypes](./reference/repo-archetypes.md) — that drives workspace layout, dependencies, and deployment. Default to a `pnpm` monorepo (`apps/`, `packages/`, `docs/`) once multiple apps or shared packages exist; keep a single-purpose tool or docs site as a single package until a second concern earns a monorepo.

## 2. Choose only the capabilities the project needs

- **UI project:** start from Patternmode ([UI Projects](./reference/ui-projects.md)) on Next.js App Router, Tailwind CSS v4, and Base UI (`@base-ui/react`); add Storybook only for complex shared UI.
- **Full-stack product app:** Drizzle + Neon via `@howells/neon` ([Neon](./reference/neon.md)), WorkOS auth, React Query for client server-state, `@howells/envy` in `packages/env`, and the narrowest typed API seam (`tRPC` opt-in for same-workspace TS clients; OpenAPI/oRPC for external consumers).
- **AI or agent-capable repo:** repo-local `models.ts` over OpenRouter (including embeddings), OpenRouter Decisions API for bounded judgments, `@howells/fieldwork-sdk` for web search/crawl/parse, `howells/motif` for fal.ai image/media generation, `packages/mastra` when multi-step orchestration is needed, and `packages/mcp` only for a standalone read-only MCP server ([Agentic Development](./reference/agentic-development.md)).
- For a small personal project that needs analytics, use [Howells Experiments in PostHog US](./reference/stack-decisions.md#personal-project-analytics).

## 3. Create the baseline files first

Use the applicable [Config Snippets](./reference/config-snippets.md). The root example assumes a monorepo. For a single package, run tools directly and omit workspace tasks.

- `package.json` & `.node-version` (`24`)
- `pnpm-workspace.yaml` & `turbo.json` (monorepos)
- `oxlint.config.ts` (spelled `.ts`) & `oxfmt.config.ts`
- `tsconfig.json` (explicit `@howells/typescript-config` leaf preset)
- `.husky/pre-commit` (`pnpm lint-staged`) & `.claude/settings.json` (scoped format hook)
- `components.json` (UI repos)
- `vercel.json` (web apps: `main`-only Git deploys, `HUSKY=0` offline-first install, ignore gate in monorepos)
- `AGENTS.md` (short, under 300 words, pointing to `~/Sites/home/docs/agents/*`)

Choose initial package seams with [Package Boundaries](./reference/package-boundaries.md).

## 4. Install the shared toolchain

- `@howells/lint`, `@howells/typescript-config`, `typescript`, `husky`, `lint-staged`, `tsx`, `vitest` (when a test runner is needed), `turbo` (monorepos) and `@howells/envy` (when runtime env exists).
- Do not install direct `oxlint`, `oxfmt`, Biome, Prettier, or ESLint dependencies.

## 5. Keep scripts standard

Use the fixed root vocabulary (`dev`, `build`, `test`, `typecheck`, `lint`, `lint:fix`, `prepare`) plus explicit action verbs (`db:*`, `deploy:*`, `generate:*`, `e2e`, `release`). See [package.json: scripts and versions](./reference/package-scripts.md) for banned names.

## 6. Wire the agent layer lightly

Keep one short `AGENTS.md` (no `CLAUDE.md`) and rely on globally installed skills ([Development Skills](./reference/development-skills.md)) rather than copying skill instructions into product repos.

## 7. Verify the baseline before feature work

Run the checks that apply to your project. For a small tool without a test suite, exercise it on a representative input and check the result.

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

Confirm the first `pnpm lint` run shows `anti-slop(...)` / `unicorn(...)` rules (proving `oxlint.config.ts` loaded).

## 8. Record intentional deviations

When departing from a house default (framework, persistence, auth, API seam, env layer, UI baseline, or Actions/CI), write a brief ADR under `docs/adr/` so the decision is not reopened in future sessions.

## 9. Set the deployment shape early

Use [Deployment Defaults](./reference/deployment-defaults.md) and [npm Publishing](./reference/npm-publishing.md):

- **Vercel:** light native `main`-only builds for Next.js apps and docs
- **Railway:** worker-heavy or multi-service backends
- **GitHub Actions:** disabled on non-publishing repos; OIDC `release.yml` only for npm packages
