---
title: "Stack decisions"
description: "The current default stack for new TypeScript product and config work: Next.js, Drizzle, Neon, typed boundaries chosen by consumer shape, and the pinned toolchain."
---

# Stack decisions

These are the current default decisions for new TypeScript product work and shared config repos.

## One job, one owner

Each job below has one owner. Use it, and extend it when it lacks something. Do not write a second version in a project.

| Job | Owner | Checked by |
| --- | --- | --- |
| Search, read and parse the web | `@howells/fieldwork-sdk` | Lint |
| Decode, orient, crop, resize and encode images | Sharp on Node, native image APIs in the browser or on device | Review |
| Generate and edit images, including background removal | `@howells/motif-sdk` | Lint |
| Call language and embedding models | OpenRouter, with picks in the repo's `models.ts` | Review |
| Classify, route and rank | OpenRouter Decisions API | Review |
| Store files ([new integrations](./deployment-defaults.md#media-delivery)) | `@materialinstruments/r2` in Material Instruments projects, `files-sdk` with its R2 adapter elsewhere | Review |
| Convert, compare and extract colors | `@materialinstruments/colorscope` | Review |
| Find a representative square of material in a photo | `@instruments/quadrat` | Review |
| Segment a named surface and work on mask pixels | `@materialinstruments/surface-masks` | Review |
| Read environment variables | `@howells/envy` | Lint |
| Connect to Postgres | `@howells/neon` with Drizzle | Review |
| Limit parallel work | `p-map` for a list, `p-limit` for separate calls | Review |
| Retry a failed call | The client's own retries, otherwise `p-retry` | Review |
| Make a URL slug | `@sindresorhus/slugify` | Review |
| Lint, format and check types | `@howells/lint`, `@howells/typescript-config` | Lint |

Howells projects opt in to the [`owners` preset](./config-snippets.md#root-oxlintconfigts) in `@howells/lint` 4.4 and later. When upgrading from 4.3, add it explicitly to keep `howells/use-owner` active. The rule flags direct calls to known Fieldwork and Motif providers and imports of retired packages. Tests can still use provider URLs.

Check what the call does before moving it. A provider can handle both images and audio. If the shared SDK lacks the operation, keep the working call and explain the exception at that line.

Two jobs have no owner yet: fetching a URL that a user supplies, and the Material Instruments interface, where `@instruments/materia-ui` and `@materialgraph/ui` overlap. Do not start another version of either.

When a third project needs the same code, give the job an owner here, move the code there and delete the copies.

## Image processing and analysis

Start with the original. Apply orientation once, before measuring or cropping. Keep boxes and masks aligned with the upright image. Work in sRGB for ordinary photographs. Keep calibrated captures and data maps in the color space their workflow requires.

- **Keep a finished cut-out.** Check the pixels, since an image with an alpha channel can still be opaque. Preserve partial opacity, holes and shadows. Trim only empty margins. Flatten onto a background only for an explicitly opaque output.
- **Measure locally.** Use ColorScope for palettes and color comparisons, Quadrat for a representative patch and `@materialinstruments/surface-masks/masks` for mask pixels. Keep the meaning and acceptance of the result in the product.
- **Ask the right question.** To select a named surface, use `@materialinstruments/surface-masks/segment`, which calls Motif. Use OpenRouter Decisions for bounded judgments about an image.
- **Pay once for work that needs it.** Use Motif’s `cutout` for a foreground object on an opaque photo. Use its other tasks for generation and edits. Check the price for the expected volume. Treat missing estimates and rounded zeros as unknown. Send only permitted inputs, keep private images private and resume an accepted job by its request ID.

Check a rotated photo, an opaque photo and a cut-out on light and dark backgrounds. Test that a finished cut-out makes no provider call. Compare analysis on the same region of the same pixels. Check the saved or exported result as well as the preview.

## Core tools

- **Package manager:** `pnpm`
- **Task runner:** Turborepo
- **Language:** TypeScript
- **Lint and format:** `@howells/lint` (Oxlint / Oxfmt), or Ultracite directly outside Howells repos
- **TypeScript config:** `@howells/typescript-config`
- **Env parsing:** `@howells/envy`
- **Git hooks:** `husky` with `lint-staged` (format-only on commit)
- **Runtime:** Node 24 LTS

Shared config packages and each root `package.json` pin exact versions. This page records only major-version policy.

## Current major-version lane

Review this table when a compatibility-significant major changes; keep exact minor and patch versions in workspace catalogs and lockfiles.

| Surface      | Current major for new work | Adopted/reviewed |
| ------------ | -------------------------: | ---------------- |
| Node.js      |                         24 | 2026-08-26       |
| pnpm         |                         11 | 2026-08-26       |
| Next.js      |                         16 | 2026-08-26       |
| React        |                         19 | 2026-08-26       |
| TypeScript   |                          7 | 2026-09-07       |
| Tailwind CSS |                          4 | 2026-08-26       |
| Turborepo    |                          2 | 2026-08-26       |
| Vitest       |                          5 | 2026-09-24       |
| Storybook    |                         10 | 2026-08-26       |
| AI SDK       |                          7 | 2026-08-26       |

For published packages, test every runtime major still claimed in `engines`, even if the new-project lane has moved on. Dropping an existing runtime floor waits for a deliberate package major. Treat persisted classifications, machine-readable output shape, schema meaning, and nullability as compatibility surfaces too: a semantic break may require a major even when function names do not change.

## Package manager

- Use `pnpm` and pin `packageManager` in the root `package.json`.
- Prefer one lockfile at the repo root.
- Put shared dependency versions in the `pnpm-workspace.yaml` catalog.
- Keep pnpm settings, overrides, patches, and `allowBuilds` policy in `pnpm-workspace.yaml`, not the ignored `package.json#pnpm` field.
- Explicitly allow or deny dependency build scripts.
- For serious public-facing repos, cool down newly published third-party versions (`minimumReleaseAge`); keep first-party or private exclusions exact and reviewed.
- Default workspace layout:

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

## Node version policy

Use Node 24 LTS as the Howells stack baseline.

- App and service repos: pin `engines.node` to `>=24 <25` and `.node-version` to `24` (or the current Node 24 LTS patch).
- Published packages: keep runtime support back to Node 22 when the package does not need Node 24 APIs, while building and testing on Node 24.

Do not start new work on Node 20 (end-of-life). Do not standardize on Node 26 until it reaches LTS.

## Turborepo

Use Turbo as an orchestrator, not as a place to hide complexity.

- Keep `turbo.json` small with cache disabled by default (stale-cache failures have cost more than slower local runs).
- Keep `globalDependencies` limited to `.env` files, and scope environment variables at the task level.
- Put package-specific exceptions in leaf packages when needed.
- Avoid deprecated `turbo run --parallel`; let persistent `dev` tasks run through task config.

## TypeScript

Use `@howells/typescript-config` and select the leaf preset explicitly:

- Next.js app: `@howells/typescript-config/nextjs`
- Bundler DOM app: `@howells/typescript-config/bundler-dom-app`
- React library: `@howells/typescript-config/react-library`
- Non-DOM app: `@howells/typescript-config/bundler-no-dom-app`
- Non-DOM package: `@howells/typescript-config/bundler-no-dom-library-monorepo` or `tsc-no-dom-library`

Rules:

- do not reintroduce a vague `base.json`
- keep shared presets thin; keep `paths` in the consumer repo with targets relative to its config
- remove retired `baseUrl` and obsolete `ignoreDeprecations`
- declare Node, worker and test ambient `types` in their owning leaf configs

Native TypeScript 7 is the default for checking and supported declaration emission. Pin the reviewed stable compiler in the workspace catalog and verify `tsc --version` from each checking package. Scripts that import the JavaScript compiler API need a separate TypeScript 6 tooling dependency (`@typescript/typescript6`); do not use a whole-workspace override to force third-party compiler versions.

## Linting and formatting

Use Oxlint and Oxfmt through the latest `@howells/lint`.

- non-React or server repo: `@howells/lint/oxlint/core`
- React package: `@howells/lint/oxlint/react`
- Next.js app: `@howells/lint/oxlint/next`
- formatting: `@howells/lint/oxfmt`

The base presets warn when a file exceeds 600 lines of code. Blank lines and comments do not count. Review the responsibilities in the file before splitting it. Remove old blanket overrides that hide the warning.

Rules:

- avoid repo-local lint wrappers unless the repo has a genuinely unique constraint
- do not install direct `oxlint`, `oxfmt`, Biome, Prettier, or ESLint dependencies in consumer repos
- use `howells-check`, `howells-fix`, `howells-oxlint`, and `howells-oxfmt` instead of raw tool binaries
- prefer targeted inline suppressions with a reason (`howells/require-disable-reason`) over broad config weakening
- use `@howells/envy` lint helpers with Oxlint when a repo enforces "no direct `process.env`"

## Environment variables

Use `@howells/envy` for repos with runtime configuration: schema in `packages/env`, explicit parsing, separate server and client env modules, direct `process.env` allowed only inside the env boundary, and provider env checks before deploy. Do not keep hand-written dotenv loading or ad hoc `process.env` reads once Envy owns that surface.

## Personal project analytics

For Daniel’s small personal sites, games and tools that need analytics, use the existing **Howells Experiments** project in PostHog US. Keep a separate project when the product needs its own analytics setup or has a different data residency requirement. Leave existing projects in place unless a move is requested.

Read the shared project token from the environment. Send events to `https://us.i.posthog.com` and set the `experiment` property to a stable project slug on every event, including automatic pageviews. Verify a stored event in Howells Experiments by filtering on that slug.

## Git hooks

Keep Git hooks minimal and fast enough that nobody bypasses them:

- `prepare`: `husky`
- `.husky/pre-commit`: `pnpm lint-staged`
- No `pre-push` hook and no `prepush` script. Run `pnpm typecheck`, `pnpm lint`, and `pnpm test` directly before pushing.

`lint-staged` runs one glob and one command: `howells-oxfmt --write` over `*.{js,ts,jsx,tsx,json,jsonc,css,md,mdx}`. Staging formats and never lint-fixes. See [Config Snippets](./config-snippets.md) for exact shapes.

## Agent hooks

Git hooks are the enforcement layer because they see every change regardless of harness (Claude Code, Codex, T3 Code, or manual edits). Agent hooks only tidy a session.

- **Claude Code:** commit one `PostToolUse` hook, matcher `Edit|Write`, that formats only the file just edited inside `$CLAUDE_PROJECT_DIR`. See [Config Snippets](./config-snippets.md).
- **Keep lint fixes out of hooks.** A raw autofix can weaken an assertion by turning `toBe(true)` into `toBeTruthy()`. On 16 September 2026, one repo had 276 weakened assertions and another had 121. Run `lint:fix` deliberately and review the diff. The shared fixer limits edits in recognised tests to formatting and whitespace.
- **Nothing that writes files on `Stop` or `SubagentStop`.** Those fire across concurrent sessions and subagents and rewrite files other agents are still editing.
- **No `|| true` or `2>/dev/null` on a formatter.** Hiding errors masks missing binaries.
- **Codex:** no project `.codex/hooks.json`; `lint-staged` formats changes at commit.

## Deploying to Vercel

Production apps build natively on **Vercel** from pushes to `main`, with branch/PR/Dependabot previews disabled by default and light build settings (`HUSKY=0`, filtered offline-first installs, zero-cost ignore gates for monorepos, and Turbopack cache preservation). Local prebuilt deploys (`vercel build --prod && vercel deploy --prebuilt`) are retired. Full configuration lives in [Deployment Defaults](./deployment-defaults.md).

## UI stack

For new UI repos, start from Patternmode as documented in [UI Projects](./ui-projects.md): Next.js App Router, React, Tailwind CSS v4, Base UI (`@base-ui/react`), `motion` (imported from `motion/react`), `@howells/motion`, and `@patternmode/*` components. Radix (`radix-ui`, never split `@radix-ui/*`) is the deliberate opt-out via `npx shadcn init -b radix`.

### Next.js baseline

- Turbopack is the default bundler.
- Adopt Cache Components (`use cache`) as the caching model.
- Use `proxy.ts` for request interception; `middleware.ts` is deprecated. This repo ships a `proxy.ts` example for markdown content negotiation on docs routes.
- **Intent-based preloading for interactive apps:** code-split heavy client overlays (`next/dynamic` / `React.lazy`) out of cold public bundles and warm their chunks + React Query caches on hover/focus dwell (~65 ms, canceled on leave/blur, skipping speculative hover when `saveData` is set) plus immediate `pointerdown`. Under Next.js 16 `partialPrefetching`, `<Link prefetch="auto">` warms only the shared App Shell — gate `prefetch={true}` on intent for high-value detail links rather than firing unconditional prefetches across a full card grid.

## Client data fetching

Use `@tanstack/react-query` for all client-side data fetching. No raw `fetch` in components.

- Create a `lib/api.ts` (or `query-options.ts`) with typed query option factories and hooks wrapping `useQuery` and `useMutation`.
- Create a `lib/query-provider.tsx` client component with `QueryClientProvider`.
- Server Components fetch data directly from the database or internal packages — React Query is only for client components.
- Mutations invalidate related query keys on success.
- SSE streams and one-shot fire-and-forget fetches are the only exceptions.

```ts
// lib/api.ts
export function usePersonas() {
  return useQuery({
    queryKey: ["personas"],
    queryFn: () => apiFetch<Persona[]>("/api/personas"),
  });
}

export function useUpdatePersona() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) =>
      apiFetch(`/api/personas/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ["personas"] });
      qc.invalidateQueries({ queryKey: ["personas", id] });
    },
  });
}
```

React Query owns loading, errors, caching, and invalidation. Do not rebuild that state with `useEffect`, `useState`, and `fetch`.

## AI, agents, and MCP

AI-capable repos use this starting shape (full details in [Architecture Defaults](./architecture-defaults.md) and [Agentic Development](./agentic-development.md)):

- **Model access:** OpenRouter is the single route, including embeddings. Each repo keeps one `models.ts` naming the model and measured settings for each job; callers never write raw model strings. Direct `@ai-sdk/*` providers are the escape hatch only for capabilities OpenRouter lacks.
- **Bounded judgments:** OpenRouter Decisions API (`openrouter-decisions` skill) for classification, routing, triage/dismissal gates, grounding checks, moderation, and image `Box` location instead of prompt-and-parse LLM calls.
- **Web search, crawl, extraction, and document parsing:** `@howells/fieldwork-sdk` in code or Fieldwork MCP in agent sessions instead of wiring Exa, Firecrawl, Tavily, or parsers separately.
- **Image generation and media utilities:** `@howells/motif-sdk` and `@howells/motif-cli` in front of fal.ai.
- **Agent orchestration:** `ai` + `@openrouter/ai-sdk-provider` + `zod` for simple calls; `@mastra/core` + `mastra` in `packages/mastra` for multi-step agents, tools, workflows, memory, or observability; [dynamic tool selection](./agentic-development.md#dynamic-tool-selection-with-toolpick) only for a measured benefit; `packages/mcp` only for a standalone read-only MCP server without Mastra.

## Documentation

If the repo needs a docs site, prefer Fumadocs on Next.js. Otherwise keep docs as plain Markdown until the repo actually needs a docs UI.

See also: [Default Dependencies](./default-dependencies.md), [Architecture Defaults](./architecture-defaults.md), [Package Boundaries](./package-boundaries.md).
