---
title: "Config snippets"
description: "Starting config for Turbo, TypeScript, linting, Vercel, hooks, and shared root scripts."
---

# Config snippets

Adjust names and filters while preserving the script and workspace contracts.

## Root `package.json`

```json
{
  "name": "my-project",
  "private": true,
  "packageManager": "pnpm@latest",
  "scripts": {
    "dev": "turbo run dev --filter=web",
    "build": "turbo run build",
    "test": "turbo run test --concurrency=2",
    "typecheck": "turbo run typecheck",
    "lint": "turbo run lint && howells-workspace-check",
    "lint:fix": "turbo run lint:fix && howells-workspace-fix",
    "prepare": "husky"
  },
  "devDependencies": {
    "@howells/lint": "latest",
    "@howells/typescript-config": "latest",
    "husky": "latest",
    "lint-staged": "latest",
    "tsx": "latest",
    "turbo": "latest",
    "typescript": "7.0.2",
    "vitest": "latest"
  },
  "lint-staged": {
    "*.{js,ts,jsx,tsx,json,jsonc,css,md,mdx}": "howells-oxfmt --write"
  },
  "engines": {
    "node": ">=24 <25"
  }
}
```

Notes:

- replace `web` with the primary app package when needed
- [package.json: scripts and versions](./package-scripts.md) is the full script vocabulary and banned-name list
- for published packages that support Node 22, use `"node": ">=22"` in the package itself while keeping repo tooling on Node 24

## `.node-version`

```text
24
```

Keep local development, CI, and deployment runtimes on Node 24 LTS. Do not use Node 26 for the house baseline until it reaches LTS.

## Default workspace shape

For a full-stack product repo, start with the core shape:

```text
apps/
  web/
packages/
  db/
  ui/
  tailwind-config/
  env/                    # when typed env is centralized
  motion/                 # when motion tokens/presets are shared
```

Add capability packages only when the repo needs them:

```text
apps/
  storybook/              # only for complex shared UI
packages/
  trpc/                   # optional: same-workspace typed API
  auth/                   # when auth is shared
  ai/                     # only the model table for each job; no client or provider code
  mastra/                 # when Mastra owns agent/workflow runtime behavior
  mcp/                    # only for a standalone read-only MCP server without Mastra
  assets/                 # when assets are shared
  upload/                 # only if the repo has real upload/media behavior
```

This is a starting shape, not a checklist. Do not create empty packages just to satisfy either diagram.

## `pnpm-workspace.yaml`

```yaml
packages:
  - "apps/*"
  - "packages/*"

minimumReleaseAge: 1440
minimumReleaseAgeExclude:
  - "@howells/*"

allowBuilds:
  esbuild: true
  sharp: true

catalog:
  typescript: "7.0.2"
```

Add extra workspaces such as `scripts/*` explicitly. Keep private-package cooldown exclusions exact, review each lifecycle build entry, and pin catalog versions in the consuming repo.

## Root `turbo.json`

```json
{
  "$schema": "https://turborepo.dev/schema.json",
  "ui": "stream",
  "globalDependencies": ["**/.env", "**/.env.local"],
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "inputs": ["$TURBO_DEFAULT$", ".env*"],
      "outputs": [".next/**", "!.next/cache/**", "dist/**", "build/**"],
      "cache": false
    },
    "dev": {
      "inputs": ["$TURBO_DEFAULT$", ".env*"],
      "cache": false,
      "persistent": true
    },
    "start": {
      "dependsOn": ["build"],
      "cache": false,
      "persistent": true
    },
    "lint": {
      "cache": false
    },
    "lint:fix": {
      "cache": false
    },
    "typecheck": {
      "cache": false
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**", "playwright-report/**", "test-results/**"],
      "cache": false
    }
  }
}
```

Add task-level `env` only when the task reads it.

## `vercel.json` (light native Vercel build)

Single-app Next.js repo:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs",
  "installCommand": "HUSKY=0 PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 pnpm install --frozen-lockfile --prefer-offline",
  "buildCommand": "pnpm build",
  "git": {
    "deploymentEnabled": {
      "main": true,
      "*": false,
      "**": false
    }
  }
}
```

In a monorepo, scope `installCommand` with `--filter web...`, build the app directly (`pnpm --filter web build` so `.next/cache` persists), and add `"ignoreCommand": "node scripts/vercel-ignore.mjs web"` so docs, test, and sibling-app pushes exit `0` in <40 ms with zero build minutes billed.

## Vitest & Playwright concurrency defaults

Vitest defaults to `os.availableParallelism()` forked Node processes per runner, and Playwright defaults to half of CPU cores locally. Across a Turbo fan-out or 4–6 concurrent agent sessions, uncapped runners thrash CPU and RAM.

- **Monorepos with uniform Vitest suites:** prefer a single root `vitest.config.ts` with `projects: ["apps/*", "packages/*"]`, `fsModuleCache: true`, and `maxWorkers: 2`–`4` (and repeat `maxWorkers: 2` in each package config so `pnpm --filter <pkg> test` stays bounded).
- **Monorepos using `turbo run test`:** keep `"test": "turbo run test --concurrency=2"` at the root and cap every package at `maxWorkers: 2` (in `vitest.config.ts` or `vitest run --maxWorkers=2`).
- **Pure TypeScript packages (`isolate: false`):** for packages with no shared mutable module state, setting `isolate: false` gives a 5–10× speedup (most of `bun test`'s headline speed without leaving Vitest). Keep isolation on for DOM, stateful, or mock-heavy suites.
- **Playwright:** set `workers: isCi ? 1 : 2` explicitly (never leave `workers` `undefined` locally).

```ts
// vitest.config.ts (Vitest 5)
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    fsModuleCache: true,
    isolate: false, // omit for DOM or stateful suites
    maxWorkers: 2,
  },
});
```

Override upward via CLI flags (`--maxWorkers=6`, `--concurrency=4`) only when running solo.

## Root `oxlint.config.ts`

For a Next.js monorepo:

```ts
import next from "@howells/lint/oxlint/next";

export default {
  extends: [next],
};
```

For a non-UI or mixed repo, start with `@howells/lint/oxlint/core` or add targeted overrides.

Every package that lints carries its own `oxlint.config.ts` extending the closest preset (`core`, `react` or `next`), and the file is spelled `.ts`. Oxlint reads only `oxlint.config.ts` and `oxlint.config.mts`. A config named `.mjs`, `.js`, `.cjs` or `.json` is never read, the run is quiet and it exits 0. Verify a fresh setup by reading the rule names in the first `pnpm lint` run — `anti-slop(...)` and `unicorn(...)` present means the preset loaded. A large first-load backlog is held with a ratchet against a committed baseline (`howells-ratchet`), so the count can only fall. The `howells-lint` skill carries the sweep and the fixer.

## Root `oxfmt.config.ts`

```ts
import howells from "@howells/lint/oxfmt";

export default howells;
```

## Root `tsconfig.json`

For a UI-oriented monorepo root:

```json
{
  "extends": "@howells/typescript-config/bundler-dom-app",
  "exclude": [
    "node_modules",
    "**/node_modules",
    "**/.next",
    "**/dist",
    "**/storybook-static"
  ]
}
```

For a Next.js app leaf:

```json
{
  "extends": "@howells/typescript-config/nextjs",
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"]
}
```

For a React library leaf:

```json
{
  "extends": "@howells/typescript-config/react-library",
  "include": ["src/**/*.ts", "src/**/*.tsx"]
}
```

For a non-DOM package:

```json
{
  "extends": "@howells/typescript-config/bundler-no-dom-library-monorepo",
  "include": ["src/**/*.ts"]
}
```

## `components.json` for UI repos

Use this when the repo owns a local shared UI package. The `registries` entry lets `npx shadcn add @patternmode/<name>` install Patternmode items:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "base-nova",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "packages/tailwind-config/shared-styles.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "iconLibrary": "lucide",
  "registries": {
    "@patternmode": "https://patternmode.com/r/{name}.json"
  },
  "aliases": {
    "components": "packages/ui/src/components",
    "utils": "packages/ui/src/lib",
    "ui": "packages/ui/src/components",
    "lib": "packages/ui/src/lib"
  }
}
```

## Git hooks

Commit `.husky/pre-commit`:

```sh
pnpm lint-staged
```

`prepare` runs `husky`. There is no `.husky/pre-push` hook.

### Staging is format-only, always

```json
"lint-staged": {
  "*.{js,ts,jsx,tsx,json,jsonc,css,md,mdx}": "howells-oxfmt --write"
}
```

Never `howells-fix`. It applies every autofix Oxlint offers, including four Vitest rules that rewrite assertions (`toEqual` → `toStrictEqual`, `toBe(true)` → `toBeTruthy()`, `toBe(false)` → `toBeFalsy()`, `describe("name", ...)` → `describe(name, ...)`), and exits 1 on unfixable findings. Run `pnpm lint` and `pnpm typecheck` explicitly before pushing.

### A lint backlog gets a ratchet, not an exemption

A repo whose `lint` script reports more than roughly 40 findings still adopts `@howells/lint`:

- Keep `"lint"` as the unratcheted `howells-check` run, and temporarily add `"lint:ratchet": "howells-ratchet"` and `"lint:rebaseline": "howells-ratchet --write"` against a checked-in `lint-baseline.json` (formatting is never baselined).
- Generate the baseline against the same tree CI/dev lints — if a repo generates types (Fumadocs `.source/`, Prisma client), make `lint` run the generator first so missing generated files don't flood `no-unsafe-*`.
- Delete `lint-baseline.json` and the temporary ratchet scripts once the backlog hits zero.

## Claude Code hooks: `.claude/settings.json`

Commit this, merged into any existing settings. It formats only the file an `Edit` or `Write` touched, and only inside `$CLAUDE_PROJECT_DIR` (so edits to sibling repos or global `AGENTS.md` are never rewritten by this repo's formatter). Needs `jq`.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "f=$(jq -r '.tool_input.file_path // empty'); [ -f \"$f\" ] || exit 0; case \"$f\" in \"$CLAUDE_PROJECT_DIR\"/*) ;; *) exit 0 ;; esac; case \"$f\" in *.js|*.jsx|*.ts|*.tsx|*.mjs|*.cjs|*.mts|*.cts|*.json|*.jsonc|*.css|*.md|*.mdx) cd \"$(dirname \"$f\")\" && \"$CLAUDE_PROJECT_DIR/node_modules/.bin/howells-oxfmt\" --write \"$f\" >/dev/null ;; esac"
          }
        ]
      }
    ]
  }
}
```

## Envy env boundary

```ts
// packages/env/src/schema.ts
import { defineEnv, v } from "@howells/envy";
import { z } from "zod";

export const envSchema = defineEnv({
  server: {
    DATABASE_URL: v(z.url()),
  },
  public: {
    NEXT_PUBLIC_APP_URL: v(z.url()),
  },
});
```

Run `envy check` before manual deploys or inside deploy scripts (using `@howells/envy/adapters/*` for Vercel or Railway). Do not create standalone assertion-only `audit:env` or `env:check` scripts.

## Drizzle + Neon db client

Use `@howells/neon` — full rationale in [Neon](./neon.md).

```ts
// packages/db/src/client.ts
import { createHttpDb } from "@howells/neon/http";
import { getDatabaseUrl } from "@your-scope/env"; // pooled DATABASE_URL

import * as schema from "./schema";

export const db = createHttpDb({ schema, url: getDatabaseUrl() });
export type Db = typeof db;
```

Need interactive transactions (`db.transaction(async (tx) => ...)`), `LISTEN/NOTIFY`, or a long-running worker? Swap to `createPooledDb` from `@howells/neon/pool` (hardened `pg`, same call shape). Never use `drizzle-orm/neon-serverless`; enforce with `createOxlintConfig()` from `@howells/neon/lint`.

```ts
// drizzle.config.ts — asserts the DIRECT (non-pooler) endpoint
import { neonKitConfig } from "@howells/neon/kit";

export default neonKitConfig({
  directUrl: process.env.DIRECT_DATABASE_URL ?? "",
  schema: "./packages/db/src/schema.ts",
});
```

Local or disposable database workflow:

```json
{
  "scripts": {
    "db:push": "envy run local --schema packages/env/src/schema.ts --from .env.local -- drizzle-kit push",
    "db:studio": "envy run local --schema packages/env/src/schema.ts --from .env.local -- drizzle-kit studio"
  }
}
```

For production or valuable data, replace `db:push` with checked-in reviewed migrations against an explicit target. Keep `db:push` out of production deployment scripts.

## Minimal `AGENTS.md`

```md
# Project Name

One-line description of what this repo is.

## Commands

`pnpm dev`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.

## Agent skills

### Issue tracker

Linear, workspace `howells`, team `KEY`. See `~/Sites/home/docs/agents/issue-tracker.md`.

### Triage labels

Default triage labels. See `~/Sites/home/docs/agents/triage-labels.md`.

### Domain docs

Single-context. See `~/Sites/home/docs/agents/domain.md`.
```

Keep it short, operational, and under 300 words.
