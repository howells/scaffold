---
title: "Deployment defaults"
description: "Light native Vercel builds, Railway for workers, environment preflight, and npm-only GitHub Actions."
---

# Deployment defaults

Choose the deployment shape with the repo architecture.

## Default web deployment

For Next.js apps, docs sites, and Storybook-like web surfaces, default to **Vercel**.

### Native Vercel builds, light and fast

Production apps build natively on **Vercel** from pushes to `main`. Local prebuilt deploys (`vercel build --prod && vercel deploy --prebuilt`) and container/remote-Mac build scripts are retired.

Keep Vercel builds fast and cheap by default:

- **Automatic deploys on `main` only:** disable automatic branch, PR, and Dependabot preview builds in `vercel.json` (`"git": { "deploymentEnabled": { "main": true, "*": false, "**": false } }`). Create a preview deliberately when active review needs one.
- **Zero-cost ignore gate in monorepos:** set `ignoreCommand` to a zero-dependency Node script (`node scripts/vercel-ignore.mjs <app>`) that exits `0` in <40 ms when a push only touches docs, tests, or sibling apps — **0 build minutes billed**.
- **Filtered offline-first installs:** run `HUSKY=0 PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 pnpm install --frozen-lockfile --prefer-offline` (with `--filter <app>...` in monorepos) so Vercel reuses its cached pnpm store and skips Git hooks and browser binaries.
- **Direct Next.js 16 Turbopack builds with persistent cache:** invoke the app's `build` script directly (avoiding unnecessary Turbo wrapper overhead) so `.next/cache` survives across builds.
- **Standard build machine + Fluid Compute:** stay on Vercel's standard (1x) build machine and Fluid Compute (`fluid: true`); do not reach for Edge Functions. Default function timeout is 300s — set `maxDuration` only when a route needs a tighter or longer bound.
- **No build-time DB/Redis prerender stalls:** mark pages that always fetch live data with `export const dynamic = "force-dynamic"` so `next build` does not stall on doomed static prerender retries.
- **Custom image loader when assets live on a CDN:** avoid Vercel Image Optimization billing when images already come from a dedicated media service or CDN.
- **Prefer `vercel.ts` (`@vercel/config`)** for new projects when checked-in typed config helps; `vercel.json` remains fine for small static configs.
- **Manual fallback:** `pnpm deploy:prod` (`vercel deploy --prod --scope <team>`) stays available for manual remote deploys when needed.

## When Vercel is not enough

When a system becomes worker-heavy, cron-heavy, or multi-service, move long-running workers and scheduled services to **Railway** while keeping web/docs surfaces on Vercel. Do not split runtimes before the workload requires it.

## API placement

1. Keep app-internal behaviour close to the main app through server composition or a focused typed service.
2. Create a separate API surface only when external or non-TypeScript consumers need a versioned contract.
3. Split into separate deployable services only when runtime constraints justify it.

## Media delivery

Keep a working storage adapter if it meets the project’s access and write requirements. Do not migrate it solely to match the default.

For new integrations, use Cloudflare R2 behind a repo-local storage boundary. Material Instruments projects go through `@materialinstruments/r2`, which can claim a free key and replace only the version it read; `files-sdk` cannot do either on R2. Projects that cannot install private packages use `files-sdk`, with only the peer dependencies the adapter needs. Keep credentials in `@howells/envy`.

Use Stow sharing links only for files intended to be public. Keep private originals and previews in access-controlled storage. Check access before serving a cached rendition, just as for the original.

## GitHub Actions

**GitHub Actions exists in these repos to publish to npm, and nothing else.** See [npm Publishing](./npm-publishing.md).

- Non-publishing repos keep GitHub Actions disabled.
- Do not build the Next.js app in GitHub Actions or run hosted PR CI by default — checks run locally and Vercel runs the production build.
- If a high-stakes multi-contributor repo keeps PR CI, record it as a deliberate exception, cancel stale runs on new pushes, and skip draft PRs.

## Environment preflight

Use `@howells/envy` before deploys that depend on runtime configuration:

- validate local env against the schema in `packages/env`
- check Vercel or Railway env before manual deploys (`envy check` / `@howells/envy/adapters/*`)
- push only schema-declared variables and never echo secrets through shell pipelines

## Optional build identity for serious production apps

For production apps where confirming the deployed revision matters, stamp `VERCEL_GIT_COMMIT_SHA` during the Vercel build and expose a non-secret `/api/version` route. Treat this as an opt-in for critical products, not a blanket gate for small sites.

## Private source maps

For apps already using Sentry, keep the upload token in the build environment. When uploading source maps, remove them from public assets before deployment. Check that a live browser chunk’s debug ID matches its uploaded map and that the public URL does not serve the map.

## Defaults summary

- Next.js app, docs, or Storybook surface: **Vercel** (native `main`-only build, Fluid Compute, previews off by default)
- Worker-heavy or multi-service backend: **Railway**
- Media storage and delivery: **Cloudflare R2** (`@materialinstruments/r2`, or `files-sdk` outside Material Instruments)
- Runtime env preflight: **`@howells/envy`**
- npm publishing: **GitHub Actions OIDC** (`release.yml`)

Record any deviation.
