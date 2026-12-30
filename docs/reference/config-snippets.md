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

Each Turbo task can start its own workers. Cap both levels and keep any tighter limits.

- Limit **Turbo** to two concurrent tasks (`turbo run test --concurrency=2`). Preserve existing targets, filters and shell steps.
- Limit **Vitest** to four workers per run. Uniform suites can share a root `projects: ["apps/*", "packages/*"]` config. Make sure direct package runs load the same limits.
- Limit **Playwright** to two workers locally and one in CI (`workers: isCi ? 1 : 2`).

```ts
// vitest.config.ts (Vitest 5)
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    fsModuleCache: true,
    maxWorkers: 4,
  },
});
```

Run calculation tests in Node with only the setup they use. Reserve the DOM, editor and browser for tests that exercise them. Keep isolation on for DOM, stateful or mock-heavy suites. Use `isolate: false` only after verifying that pure tests share no mutable state.

Enable `fsModuleCache` on Vitest 5. It reuses transformed modules and still runs assertions. A Turbo cache hit skips execution. Leave test task caching off unless the checks are deterministic and all inputs are verified.

When tuning test speed, repeat the same edit against the same tests before and after each change. Time the first useful failure and the passing rerun. Record cold and warm runs separately. Use the checks below to catch skipped work.

### Verify what runs

Use the existing commands in new and realigned projects. If `test` runs a single script, check its output and exit status directly.

1. **Trace `pnpm test`.** Read the root script through the last shell step, including anything after Turbo. For Turbo, run `pnpm exec turbo run test --dry=json` with the script's targets and filters. Inspect `tasks[].command`. Separate empty tasks and prerequisites from tests and follow forwarding scripts to spot double runs.
2. **Match files to owners.** Compare tracked tests (`git ls-files '*.test.*' '*.spec.*'`, adjusted for local naming) with each runner's list. Use `pnpm exec vitest list --filesOnly --json` or `pnpm exec playwright test --list` with the same working directory, config and filters. Compare repo-relative paths by project, keeping intentional browser runs distinct. Reject unexpected empty runs, missing files and unexplained duplicates. Name the command for each separate browser, integration, generated or live suite and say whether it ran. Narrow discovery (such as `--dir src`) only if the before and after paths match.
3. **Check filtered runs.** Verify the limits above in `pnpm --filter <pkg> test` after script flags and environment overrides. A temporary Vitest reporter can read `maxWorkers` and `fsModuleCache` from `ctx.config` in `onInit(ctx)`. Check Playwright's `config.workers` with `--list --reporter=json` locally and in CI.
4. **Verify execution.** Match the root output to the plan. When safe, break a local assertion, bypass task caches and confirm `pnpm test` exits nonzero for that failure. Restore the assertion and rerun cleanly. Keep probes away from live services and production data.

## Root `oxlint.config.ts`

In a Howells Next.js app, use the Next.js preset and opt in to the [shared tools](./stack-decisions.md#one-job-one-owner) with `@howells/lint` 4.4 or later.

```ts
import next from "@howells/lint/oxlint/next";
import owners from "@howells/lint/oxlint/owners";

export default {
  env: next.env,
  extends: [next, owners],
};
```

Use `core` for root scripts and non-React code, `react` for React packages and `next` for Next.js. Take `env` from the same preset. Oxlint does not inherit it through `extends`.

Each package that runs lint has an `oxlint.config.ts`. A package with its own config must extend `owners` itself or inherit it through a shared config. Adding it at the root alone misses those packages. Omit `owners` in projects that choose their own tools and in the SDK that implements a provider.

Keep the filename `oxlint.config.ts` or `oxlint.config.mts` so Oxlint discovers nested configs. A script that passes `--config` forces one config on the whole run.

Run `pnpm exec howells-oxlint --print-config` **from each package**. Running it at the root prints the root config even if you pass a nested file. Under `rules`, check that `max-lines` warns at 600 and that `howells/use-owner` is set to `deny` where intended. Review local overrides and run `pnpm lint` without `--quiet` to see warnings.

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

Keep lint fixes out of the staging hook so you can review changes in behaviour before committing. Run `pnpm lint` and `pnpm typecheck` before pushing.

### Clear a lint backlog

1. Run the project's generators and lint command first. Missing generated types can produce many misleading `no-unsafe-*` errors.
2. Work in one package at a time. Run `pnpm exec howells-fix` on the files you own, review the diff and fix the remaining findings by hand. The fixer limits edits in recognised tests to formatting and whitespace. Keep assertions as strong as before.
3. Split large files by responsibility. Check that a proposed change preserves ordering and concurrency limits, especially for paginated requests and work on large images. Give a specific reason for any unavoidable suppression on the affected line.
4. Run lint, type checks and the affected tests again. Keep the existing rules and file coverage in place.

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
