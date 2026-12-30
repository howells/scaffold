---
title: "Stack in practice"
description: "Services, packages, and skills actually used across active repos."
---

# Stack in practice

This snapshot records the services, packages, and skills used across active repos as of December 2026. [Stack decisions](./stack-decisions.md) defines the new-project standard.

## Services

| Category | Default | Also in use |
| --- | --- | --- |
| **Hosting** | Vercel (native `main`-only builds, Fluid Compute) | Railway for workers/services; Cloudflare Workers occasionally |
| **Database** | Neon (Postgres) + Drizzle ORM + `@howells/neon` | Upstash Redis for caching/rate-limits |
| **LLM & embeddings** | OpenRouter, with jobs & settings in repo-local `models.ts` | Direct `@ai-sdk/*` only for capabilities OpenRouter lacks |
| **Bounded judgments** | OpenRouter Decisions API (`openrouter-decisions`) | — |
| **Search / crawl / parse** | `@howells/fieldwork-sdk` (unified API over Exa, Firecrawl, Tavily, Parallel, Kernel, parsers) | Direct provider SDKs in older repos |
| **Agent browsing** | Kernel (via Fieldwork) | `browse` MCP skill for local real-browser sessions |
| **Media / voice** | fal.ai behind `@howells/motif-sdk` / `@howells/motif-cli` | ElevenLabs and local `tilde` for voice |
| **Object storage** | Cloudflare R2 (`@materialinstruments/r2`, or `files-sdk` outside Material Instruments) | Vercel Blob occasionally |
| **Auth** | WorkOS | Clerk in a smaller set of existing/lighter apps |
| **LLM observability** | Langfuse | — |
| **Product analytics** | PostHog | Vercel Analytics in a small number of existing sites |
| **Data warehouse** | Snowflake (where the data lives there) | — |
| **Errors & email** | Sentry (errors), Resend (transactional email) | — |

## Models and media

Do not duplicate model rosters here. Language and embedding picks live in each repo's `models.ts` (backed by benchmarks); bounded classifications and gates use OpenRouter Decisions; media generation lives in `howells/motif`. New AI work starts on AI SDK 7; existing AI SDK 6 products migrate deliberately.

## Packages

Authoritative pinned versions live in [Stack Decisions](./stack-decisions.md) and [Default Dependencies](./default-dependencies.md):

- **Tooling spine:** `typescript` 7, `@howells/lint` v4+, `@howells/typescript-config`, `turbo`, `husky`, `lint-staged`, `vitest` 5, `tsx`, `@howells/envy`.
- **UI repos:** `next` 16, `react` 19, `tailwindcss` 4, `zod`, `lucide-react`, `motion` + `@howells/motion`, `cn`, `class-variance-authority`, `@base-ui/react`, `@tanstack/react-query`, `nuqs`, `next-themes`, `sonner`, `cmdk`, `@howells/hairline`, and `@patternmode/*` (`stacksheet`, `aperto`, `datagrid`, `filters`, `scrollframe`, `swatch`, etc.).
- **Data & AI:** `drizzle-orm`, `drizzle-kit`, `@howells/neon`, `ai`, `@openrouter/ai-sdk-provider`, `@howells/fieldwork-sdk`, `@mastra/*`, `toolpick` (optional), `@modelcontextprotocol/sdk`.
- **Testing:** `vitest`, `@playwright/test`, `@testing-library/*`. Follow the [worker limits and isolation guidance](./config-snippets.md#vitest--playwright-concurrency-defaults).

`tRPC` is an intentional opt-in for same-workspace typed TS APIs; most single-app repos favour server composition, server actions, or plain typed fetch.

## Skills in regular use

Skills live globally (`~/Sites/skills` and installed partner skills), never vendored into repos. Most frequently reached for:

- **UI & visual craft:** `chiaroscuro`, `maquette`, `zoetrope`, `reflow`, `typecase`, `deslop` (interface copy and prose), `paste-up` (Paper decks).
- **Code & architecture:** `fettle` (structural review), `failfast`, `componentize`, `codebase-design`, `marginalia`, `howells-lint`, `mastraudit`, `openrouter-decisions`.
- **QA, browsing & launch:** `fieldtest`, `browse`, `launch`, `climb`, `reel`, `rostrum`.
- **Planning & research:** `research`, `fieldwork`, `domain-modeling`, `grilling`, `muster`, `salvage`, `nomen`, `surface`.

See [Development skills](./development-skills.md) for the full routing map.
