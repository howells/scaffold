---
title: "Repo archetypes"
description: "The handful of repo shapes most new projects start from, from a single-purpose tool to a full product monorepo, and how to pick between them."
---

# Repo archetypes

Choose one of these shapes for new TypeScript or native Apple work. PHP and Craft maintenance projects follow their existing architecture.

## 1. Full-stack product app

Use for authenticated product apps, dashboards, and database-backed products with both UI and backend logic.

Default stack: Next.js App Router, narrowest typed API seam that fits (`tRPC` opt-in for same-workspace TS clients), React Query, Drizzle + Neon (`@howells/neon`), WorkOS auth, Patternmode UI, `@howells/envy`, and Mastra / OpenRouter Decisions / Fieldwork where AI or agent behaviour is part of the product.

Typical workspace:

```text
apps/
  web/
  storybook/        # only for complex shared UI
packages/
  db/
  ui/
  tailwind-config/
  env/
  motion/
  trpc/             # opt-in: same-workspace typed API
  auth/             # when auth is shared
  ai/               # only the model table when there is no packages/mastra
  mastra/           # when Mastra owns agent/workflow runtime behavior
  mcp/              # only for a standalone read-only MCP server without Mastra
  assets/           # when multiple surfaces share assets
  upload/           # only if needed
```

## 2. UI system or design-system repo

Patternmode is the house UI system. Add recurring shared patterns there instead of starting another design-system repo. Use this shape only for a genuinely separate component catalogue:

```text
apps/
  web/              # catalogue site and /r registry
  preview/          # registry consumer check
packages/
  theme/            # private; distributed through the registry
  <pattern>/        # one published package per pattern
```

## 3. Docs or content site

Use for product docs, developer docs, or editorial/content sites with light app behaviour. Default to Next.js + Fumadocs (or plain Markdown when small). A single-package repo is fine until a second app or shared package justifies a monorepo.

```text
apps/
  web/
packages/
  ui/               # optional shared site components
  content/          # optional if content transforms are non-trivial
```

## 4. Published package

Use for OSS packages, reusable libraries, or packages with a small docs/demo site.

Default stack: package at repo root (or minimal monorepo), `tsup` or `tsc` emit as needed, Node 24 for development/release (`engines.node: ">=22"` if no Node 24 APIs are required), OIDC publishing via `.github/workflows/release.yml` (see [npm Publishing](./npm-publishing.md)). Examples: `@patternmode/stacksheet`, `@howells/envy`, `@howells/lint`, `@howells/neon`, `@howells/fieldwork-sdk`, `@howells/hairline`.

Stay lean — do not force app monorepo machinery into a library repo.

## 5. Worker or service-heavy system

Use for multi-service backends, cron-heavy systems, and background ingestion pipelines that outgrow Vercel. Deploy web/docs surfaces on Vercel and long-running workers/crons on Railway.

```text
apps/
  web/              # optional
  api/              # optional
packages/
  db/
  core/
  jobs/
  storage/
services/
  workers/
  crons/
```

## 6. AI pipeline or research repo

Use for ingestion pipelines, model orchestration, generation workflows, and classification/embedding jobs.

Default stack: `tsx`, `zod`, `ai`, `@openrouter/ai-sdk-provider`, repo-local `models.ts`, OpenRouter Decisions API for bounded judgments, `@howells/fieldwork-sdk` for web search/crawl/extract/parse, `@howells/motif-sdk` / `@howells/motif-cli` for media generation, Mastra (`packages/mastra`) when durable workflow state/agents/memory are needed, `@howells/neon` + Drizzle for persistence, and `@howells/stow-*` for durable media storage.

## 7. Native Apple client

Use for SwiftUI iPhone, iPad, or macOS apps paired with a versioned service or local store.

- keep the SwiftUI client thin over a versioned service or domain contract
- generate Xcode projects with XcodeGen when used; never hand-edit generated project files
- keep persisted `Codable` models backwards-compatible and test upgrades against earlier stored data
- verify real simulator or device interaction and own TestFlight/App Store credentials in a runbook
- use the `write-swift` skill for Swift 6 concurrency and value-type conventions

Do not force Node scripts or a web package graph onto a native repo.

## 8. Single-purpose tool

For a private CLI or script, start with one package. Verify the command on a real input. Skip publishing setup unless the package will be distributed through a registry.

## Choose an archetype

- private CLI or script → single-purpose tool
- product app → full-stack product app
- shared components → UI system repo
- docs-first surface → docs or content site
- reusable library → published package
- multiple workers/services → worker or service-heavy system
- model workflows and ingestion → AI pipeline or research repo
- SwiftUI product or native companion → native Apple client

If two archetypes apply, choose the dominant one and add only the secondary capabilities needed.
