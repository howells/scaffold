---
title: "Architecture defaults"
description: "The recurring architecture choices across active repos: a domain core, thin app clients, typed boundaries, and where orchestration lives."
---

# Architecture defaults

These defaults come from active TypeScript, UI, data, and agent repositories. PHP and Craft maintenance projects do not set the baseline for new work.

## Full-stack TypeScript app

For a serious TypeScript product app, the default stack is:

- Next.js App Router
- the narrowest typed API boundary that fits the actual consumers
- `@tanstack/react-query` for client server-state
- Drizzle + Neon via `@howells/neon`
- WorkOS for authentication
- `@howells/envy` in `packages/env` for runtime configuration

### Choose the API seam

| Consumer shape | Default seam |
| --- | --- |
| One Next.js app, no reusable external API | Server Components, server actions, or a focused typed service |
| Same-workspace TypeScript clients | `tRPC` (opt-in when shared typed procedures earn their keep), optionally with React Query |
| Separate deployables or non-TypeScript clients | A versioned OpenAPI contract, with oRPC as the TypeScript-first option |

Do not create an API layer merely to make a diagram look complete. When the API is a public product contract, check its schema and behavioural conformance in tests.

### Route composition

Keep App Router route files server-first. A page or layout composes data and product services on the server, then passes serializable data into focused client leaves only where interaction requires them.

- keep authentication and mutations behind a server boundary
- start independent data reads together and await them together
- avoid turning a whole route into a client component for one interactive control
- mark live-DB directory pages with `export const dynamic = "force-dynamic"` when static prerendering would stall builds
- move reusable business, agent, and transport contracts into a package or domain module instead of defining them inside route handlers

## Database and persistence

Use Postgres with Drizzle ORM and Neon via **`@howells/neon`** — never hand-roll drivers. Full rationale, failure modes, and config live in [Neon](./neon.md).

- **Default:** `@howells/neon/http` (`createHttpDb`, `drizzle-orm/neon-http`) for app data access, serverless functions, and short scripts; use `db.batch([...])` for atomic non-interactive writes.
- **Escape hatch:** `@howells/neon/pool` (`createPooledDb`, hardened `pg` pool) for interactive transactions (`.transaction()`), `LISTEN/NOTIFY`, or long-running batch work.
- **Avoid:** `drizzle-orm/neon-serverless` (WebSockets); enforce the ban via `createOxlintConfig()` from `@howells/neon/lint`.

### Schema and migrations

- **Schema-first:** `packages/db/src/schema.ts` is the source of truth.
- **Local and disposable databases:** `drizzle-kit push` against `DIRECT_DATABASE_URL` (bootstrap existing DBs once with `drizzle-kit pull`).
- **Production or valuable data:** checked-in, reviewed migrations against an explicit target with a repair/rollback path and smoke test. Never run runtime `CREATE TABLE IF NOT EXISTS` as a substitute for migrations.

## Client state

- server data: `@tanstack/react-query`
- local cross-component UI state: `zustand`
- URL state: `nuqs`

Do not use Zustand as a replacement for server data fetching.

## Authentication

- **Default:** **WorkOS** for user auth, SSO, org management, and sessions.
- **Deliberate opt-out:** Clerk only for lighter or existing consumer-oriented apps with a recorded reason.

Do not install both in the same new repo.

## Documentation sites

Prefer **Fumadocs** on Next.js when a repo needs a real docs site (search, navigation, polished docs UX). Otherwise keep docs as plain Markdown until the surface earns a framework.

## Shared UI and overlays

Start new UI from Patternmode (Base UI primitives via `@base-ui/react`, `@howells/motion`, and `@patternmode/*` components) and treat `shadcn` as a generator aligned to shared tokens rather than a design system. Add Storybook only for complex shared UI packages that need isolated review. See [UI Projects](./ui-projects.md) for the full setup and overlay policy (`vaul`, `@patternmode/stacksheet`, `@patternmode/aperto`).

## Media and asset storage

Keep generation separate from durable storage:

- **Generation, editing, and media utilities:** `howells/motif` (`@howells/motif-sdk` / `@howells/motif-cli`) in front of fal.ai.
- **Durable storage and delivery:** Cloudflare R2 through `@materialinstruments/r2` (or `files-sdk` outside Material Instruments), behind a repo-local storage boundary, never constructed inline in app routes.

## AI-enabled apps

For apps with AI features:

- `ai` and `@openrouter/ai-sdk-provider` for direct AI SDK calls
- **OpenRouter Decisions API** (`openrouter-decisions` skill) for bounded judgments — classification, routing, triage/dismissal gates, moderation, grounding checks, bounded extraction, and image `Box` location — returning probabilities instead of prompt-and-parse LLM text
- **`@howells/fieldwork-sdk`** for web search, crawling, structured extraction, and document parsing
- `howells/motif` for image generation, editing, and media utilities
- `zod` for structured input/output and tool contracts

### Repo-local `models.ts`

Model picks — including language and embedding models — live in one repo-local `models.ts` as OpenRouter model IDs with measured request settings alongside them. Callers import from it and never write raw model strings.

```ts
// packages/mastra/src/models.ts, or the package that owns model dispatch
export const models = {
  agent: "openai/gpt-6-luna",
  embed: "voyageai/voyage-4",
  extract: "openai/gpt-6-luna",
  vision: "openai/gpt-6-luna",
} as const;

export type Job = keyof typeof models;

export const settings = {
  extract: {
    provider: { only: ["openai"], allow_fallbacks: false },
    reasoning: { enabled: false },
  },
  vision: {
    provider: { only: ["openai"], allow_fallbacks: false },
    reasoning: { effort: "low" },
  },
} as const;
```

Name only the jobs the repo actually runs (`agent`, `embed`, `extract`, `judge`, `reason`, `triage`, `vision`, `write`). Record the date and why a pick won in the module's JSDoc, with the benchmark behind it. OpenRouter is the single route; direct `@ai-sdk/*` providers are the escape hatch only when OpenRouter lacks a capability.

### Agent and MCP surfaces

Add Mastra (`@mastra/core`, `mastra`) only when the repo needs multi-step tool-using agents, workflows, memory, or observability — not for one-off prompts.

- `packages/mastra`: agents, tools, workflows, storage, memory, observability, scorers, processors (including `toolpick` dynamic tool selection when an agent exceeds ~10–15 tools), and the repo's Mastra MCP server. Run Studio from here with `mastra dev`; add `apps/mastra-studio` only when Studio is deployed.
- `packages/mcp`: only for a standalone read-only MCP server built on `@modelcontextprotocol/sdk` without Mastra, served from an app route.
- `packages/cli`: when operations need a real command line.

There is no `packages/agents`, `packages/ingestion`, or `packages/enrichment`. A `packages/ai` holds only the model table when there is no `packages/mastra`; pipeline code belongs in a named domain package. See [Agentic Development](./agentic-development.md) for full Mastra and MCP rules.

## Runtime environment

Use `@howells/envy` in `packages/env` to own schema definition, explicit server/client parsing, generated Next.js env boundaries, lint enforcement, and provider preflight checks. App code imports typed env exports and never reads `process.env` directly.

See also: [Repo Archetypes](./repo-archetypes.md), [Package Boundaries](./package-boundaries.md), [Deployment Defaults](./deployment-defaults.md).
