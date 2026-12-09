---
title: "Scaffold repo deviations"
description: "Why this single-app documentation site omits parts of the product-monorepo baseline."
---

# Scaffold repo deviations

Scaffold is a single-app documentation site, so it omits product-monorepo machinery. This ADR records those choices as required by [Getting started, step 8](../getting-started.md).

## Considered options

- Adopt the full product-monorepo baseline verbatim (`turbo`, `packages/*`, `vitest`, `@howells/envy`).
- Deviate deliberately for a single-package content site and record the deviations here.

The full monorepo baseline would add unused configuration. This repo has one package, no runtime secrets, and a small static surface.

## Deviations

- **No `turbo` / `turbo.json`.** Turbo orchestrates work across workspace packages. This repo has a single package, so there is nothing to orchestrate.
- **No `vitest`.** The documentation-integrity script (`scripts/check-docs-integrity.ts`), generation `--check` guards (`generate:principles`, `sync:skill`), and `next build` are the test surface.
- **No `@howells/envy` / `packages/env`.** The site reads only Vercel's built-in `VERCEL_ENV`, `VERCEL_PROJECT_PRODUCTION_URL`, and `VERCEL_URL` inside one file (`src/lib/site-url.ts`).
- **`pnpm-workspace.yaml` with empty `packages`.** Kept to hold pnpm 11 settings (`allowBuilds`, `minimumReleaseAge`, `overrides`) while declaring no workspace packages.
- **Scoped lint targets in `package.json`.** `lint` passes explicit targets (`src scripts next.config.mjs source.config.ts`) alongside `oxlint.config.ts` so generated `.source/` and `.next/` output are skipped cleanly.

## Consequence

These deviations apply only to this documentation site. Multi-package product repos still adopt Turbo, Vitest, Envy, and workspace package boundaries as needed.
