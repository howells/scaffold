---
title: "Launch checklist"
description: "Checks for config, boundaries, environment, deployment, and agent surfaces before release."
---

# Launch checklist

Use this for a new repo or before shipping an aligned existing repo. For a live web app pre-launch sweep across rendered UX, SEO, perf, and errors, also run the `fieldtest` skill and ask the user to type `/launch`, which agents cannot start themselves.

## Baseline & config

- `packageManager` pinned to pnpm 11, `engines.node` pinned to `>=24 <25` (apps/services), `.node-version` set to `24`
- root `package.json` uses the fixed script vocabulary (`dev`, `build`, `test`, `typecheck`, `lint`, `lint:fix`, `prepare`) with no banned scripts (`check`, `prepush`, etc.)
- `pnpm-workspace.yaml` holds workspace catalog versions, `allowBuilds`, and `minimumReleaseAge` (for public-facing repos)
- `turbo.json` is small, cache disabled by default, task env scoped narrowly
- `oxlint.config.ts` (spelled `.ts`, verified to load `anti-slop(...)` / `unicorn(...)`) and `oxfmt.config.ts` use `@howells/lint` presets with no direct `oxlint`/`oxfmt`/Biome/Prettier/ESLint deps
- `tsconfig.json` extends explicit `@howells/typescript-config` leaf presets (no vague `base.json`)
- `husky` + `lint-staged` installed with format-only `.husky/pre-commit` (`howells-oxfmt --write`) and scoped `.claude/settings.json` `PostToolUse` format hook
- `AGENTS.md` exists, is under 300 words, has no sibling `CLAUDE.md`, and points to `~/Sites/home/docs/agents/{issue-tracker,triage-labels,domain}.md`

## UI projects

- Patternmode theme installed, `components.json` uses `"style": "base-nova"` with `@patternmode` registry, and matching `@patternmode/*` packages used instead of local copies
- shared primitives live in `packages/ui`, not app routes; Base UI (`@base-ui/react`) is used (or unified `radix-ui` on recorded opt-out)
- `motion` + `@howells/motion`, `lucide-react`, `zod`, `cn`, `sonner` installed; React Query for server state and `nuqs` for URL state
- `@patternmode/stacksheet` for stacked sheets, `@patternmode/aperto` for thumbnail-to-expanded media, `@howells/hairline` / `recharts` / `d3-*` for charts
- heavy client overlays are code-split and intent-warmed where browsing latency matters

## Full-stack and AI projects

- Drizzle + Neon via `@howells/neon` (`@howells/neon/http` default, `@howells/neon/pool` for interactive transactions, `drizzle-orm/neon-serverless` banned)
- API uses the narrowest typed seam (server composition, opt-in `tRPC`, or versioned OpenAPI/oRPC)
- WorkOS for auth (Clerk only on recorded opt-out)
- `@howells/envy` owns env access and provider preflight checks
- model IDs (including embeddings) come from one repo-local `models.ts` over OpenRouter — no raw model strings or provider clients in app routes
- bounded judgments use OpenRouter Decisions API and web search, crawling and parsing use `@howells/fieldwork-sdk`
- Use Motif for image and video generation. Check [image processing and analysis](./stack-decisions.md#image-processing-and-analysis) on real inputs, including orientation, transparency and provider calls.
- Mastra lives in `packages/mastra` only when orchestration is needed; if using `toolpick`, verify the [measured benefit](./agentic-development.md#dynamic-tool-selection-with-toolpick); standalone read-only MCP lives in `packages/mcp`

## Verification

- For visible changes, use the affected controls at phone and desktop widths where supported. Compare the same data and saved state at each width. If motion changed, repeat with reduced motion enabled.
- For account-scoped operations, test an allowed request and repeat it from the wrong account or workspace. Check that the server returns no protected data and makes no unauthorised change, including after an account switch.
- Keep live integrations opt-in. Verify that the default test run cannot write to production even when local credentials are present. For example, reject a storage mutation before sending the request.
- `pnpm install` succeeds cleanly
- `pnpm lint` succeeds (0 errors)
- `pnpm typecheck` succeeds
- `pnpm build` succeeds
- For shared packages with heavy dependencies, [check one public import](./package-boundaries.md#check-one-public-import). Verify that optional data and services load only when needed.
- [Verify what `pnpm test` runs](./config-snippets.md#verify-what-runs). The intended tests pass without accidental duplicates, failures reach the root and filtered packages keep their worker limits. Tiny content sites may intentionally omit `test`.
- `.husky/pre-commit` formats staged files cleanly without mutating logic

## Deployment & operations

- **Vercel:** native `main`-only Git deploys enabled, branch/PR/Dependabot previews off by default, `installCommand` uses `HUSKY=0 PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 pnpm install --frozen-lockfile --prefer-offline` (filtered by `--filter <app>...` in monorepos), monorepos carry a zero-cost `ignoreCommand` gate, Fluid Compute enabled, live-DB routes set `export const dynamic = "force-dynamic"` where static prerendering would stall
- **GitHub Actions:** disabled on non-publishing repos; publishing repos run only `.github/workflows/release.yml` over OIDC with `--provenance` and `pnpm pack`
- **Serious production apps (optional):** stamp `VERCEL_GIT_COMMIT_SHA` to `/api/version` for live revision checks
- After a deployment, confirm the intended revision is serving traffic and exercise the changed path on the live URL with a read-only check.
- environment preflight validates names and shapes without printing secrets
- production data migrations are checked in, reviewed, and backed by a rollback/repair path; destructive maintenance tasks support `--dry-run`
- background workers and scheduled jobs surface failures to an actionable channel instead of failing silently
