---
title: "Package boundaries"
description: "The package boundaries monorepos converge on: apps never import apps, shared code crosses explicit seams, direction enforced by tooling."
---

# Package boundaries

These boundaries keep shared infrastructure out of app code. They come from active TypeScript projects; PHP and Craft maintenance repos do not set this baseline.

## Default boundaries for a full-stack app

Start with only the boundaries the repo needs:

```text
apps/
  web/
packages/
  db/
  ui/
  env/
  tailwind-config/
  motion/
```

Add optional packages (`trpc`, `auth`, `ai`, `mastra`, `mcp`, `assets`, `upload`/`storage`, `cli`) only when the product clearly needs them.

## Dependency direction

- apps may depend on packages, never on other apps
- packages never import from apps
- cross-package imports go through deliberate public exports, not another package's internal files
- lower-level infrastructure does not depend on product-specific UI or route code

Prefer a named domain boundary over a generic `shared` package. Enforce the graph in code with `@howells/boundaries` when a repo has enough packages for accidental imports to become likely.

## Check one public import

Pass plain values into calculations and business rules. Keep database reads, editor state and network calls in the caller. A module inside the app is enough when only that app needs it.

When changing a shared export or adding a heavy dependency, build a tiny consumer that uses one function through the public API. Inspect what the production bundle includes or what the process loads at startup. Re-exporting the same code under a new name can still pull in the same data.

For example, check that comparing two colours leaves the colour dictionary out, then check that looking up a name still works. If a regression would affect several apps, keep that pair of checks in the package.

## Core packages

### `packages/db`

Drizzle schema, `@howells/neon` client, migrations, and database query helpers. Do not scatter raw DB access across app folders.

### `packages/ui`

Reusable primitives, compositions, UI hooks, and shared component utilities. Keep page-specific product UI in the app.

### TypeScript config

Do not create a local `packages/typescript-config`. Each app and package `tsconfig.json` extends the matching `@howells/typescript-config` preset directly.

### `packages/tailwind-config`

Shared Tailwind CSS v4 setup, stylesheets, and design-token wiring when multiple apps or packages consume the same styling baseline.

### `packages/env`

`@howells/envy` schema, server/client env parsing, typed exports, and generated Next.js env boundary files. Direct `process.env` reads live only here.

### `packages/motion`

Shared durations, easings, springs, and motion presets layered on `@howells/motion` when a monorepo shares custom motion tokens across apps.

## Add only when needed

### `packages/trpc`

Opt-in boundary between app UI and server procedures when a monorepo genuinely uses same-workspace `tRPC`: router definitions, procedure helpers, shared API types, and React Query integration.

### `packages/auth`

Use when auth logic is non-trivial or shared across multiple apps/packages. Do not extract early in a single-app repo.

### `packages/ai`

Holds **only** the repo-local `models.ts` table (and request settings) when the repo calls models without `packages/mastra`. No provider clients or pipeline logic.

### `packages/mastra`

Use when the repo needs agents, tools, workflows, memory, storage, observability, scorers, processors (including `toolpick`), or a Mastra MCP server. Organise by runtime concern (`agents`, `tools`, `workflows`, `schemas`, `prompts`, `runtime`, `observability`, `scorers`, `processors`, `mcp`). Run Studio from here; add `apps/mastra-studio` only when Studio is deployed. App routes call product services, never Mastra internals. See [Agentic Development](./agentic-development.md).

### `packages/mcp`

Use **only** for a standalone read-only MCP server built on `@modelcontextprotocol/sdk` without Mastra, served from an app route.

### `packages/assets`

Shared images, icons, or generated asset metadata across multiple surfaces. Keep generation calls (`@howells/motif-sdk`) in `packages/mastra` or a domain service, not here.

### `packages/upload` or `packages/storage`

Use when media storage is a real product concern. Keep the provider client (R2 via S3 SDK, `@howells/stow-server`, or `files-sdk` when multi-provider portability is proven), key naming, and metadata policy here; export product-level functions.

### `packages/cli`

Use when operations or agent workflows need a tested first-class command line with options and validation, not for one-off maintenance scripts.

### `packages/core` / `packages/utils`

Use `packages/core` only for substantial shared non-UI business logic (never a junk drawer). Use `packages/utils` sparingly for low-level helpers with no stronger domain home.

## Keep in `apps/web`

Keep routes, page compositions, app-specific loaders/actions, product-specific UI assembly, and single-use feature folders inside the app.

## Do not extract

Do not create packages for one tiny helper, one single-use feature, speculative future reuse, or vague `shared`/`common` buckets. Every package must express a real dependency boundary.

## Priority order

Create boundaries in this order as the project earns them:

1. `db`
2. `ui`
3. `env`
4. `tailwind-config`
5. `motion`
6. `mastra` (when agent orchestration is product behaviour) or `mcp` (standalone read-only server)
7. `trpc` (only when a same-workspace typed API is chosen)
