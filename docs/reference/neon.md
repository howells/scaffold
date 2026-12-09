---
title: "Neon"
description: "Neon failure modes, driver selection, and the shared @howells/neon client configuration."
---

# Neon

Six repeated failure modes explain nearly all Neon development and production instability across the portfolio. [`@howells/neon`](https://github.com/howells/neon) packages the fixes for all six so consuming repos never hand-roll clients.

## Failure modes

### F1: IPv6 connection stall

Neon endpoints publish both AAAA (IPv6) and A (IPv4) DNS records. On networks that advertise IPv6 without routing it to AWS, Node races a dead IPv6 connect alongside IPv4 and stalls (~14s hangs / `EHOSTUNREACH`). Fix: `setDefaultAutoSelectFamily(false)` + `setDefaultResultOrder("ipv4first")`.

### F2: Autosuspend and short connection timeouts

Free/Launch computes suspend after **5 minutes idle**, terminating existing connections and forcing a cold start on the next query. Default ~5s connect timeouts blow through cold starts. Fix: `connect_timeout=15` (or `connectionTimeoutMillis >= 15000`) plus backoff retries.

### F3: HMR pool leaks in `next dev`

Hot reloads re-evaluate the db client module. Plain module-level singletons leak a fresh pool on every reload until Neon's connection limit is hit. Fix: cache TCP pools on `globalThis`, or use the stateless HTTP driver.

### F4: Idle connections terminate the process

When Neon or its pooler closes an idle connection server-side, `pg.Pool` emits `'error'` on the idle client; without a listener, Node kills the process. Fix: always attach `pool.on("error", ...)` and keep `idleTimeoutMillis` below Neon's server-side drop.

### F5: Transient HTTP failures

The `neon()` HTTP driver executes one fetch per query with no built-in retry, so a single network blip surfaces as `fetch failed` / `UND_ERR_*`. Fix: resilient fetch with write-safe connection retries.

### F6: Connection budgets and endpoint misuse

Apps often stack multiple pools against one endpoint. Direct (non-`-pooler`) endpoints cap `max_connections` tightly by compute size (104 at 0.25CU). Fix: point app runtime at the pooled (`-pooler`) endpoint and reserve the direct endpoint for migrations and admin tools.

## Shared configuration

### Environment variables

Two URLs, validated through `@howells/envy`:

| Var | Host | Used by |
| --- | --- | --- |
| `DATABASE_URL` | pooled (`-pooler`) | app runtime, scripts |
| `DIRECT_DATABASE_URL` | direct | `drizzle-kit push`, migrations, studio, `pg_dump`, admin |

Include `sslmode=verify-full&channel_binding=require&connect_timeout=15` in the connection strings instead of normalizing URLs in application code.

### Driver decision table

| Situation | Driver | Adapter |
| --- | --- | --- |
| **Default** — Next.js app code, serverless, Cloudflare Workers, short scripts | `@howells/neon/http` (`neon()` HTTP + resilient fetch) | `drizzle-orm/neon-http` |
| Long-running Node service, interactive/session transactions, `LISTEN/NOTIFY`, heavy batch work | `@howells/neon/pool` (hardened `pg` pool) | `drizzle-orm/node-postgres` |
| **Avoid** | `Pool`/`Client` over WebSockets from `@neondatabase/serverless` | `drizzle-orm/neon-serverless` |

The HTTP driver is the default because it cannot leak connections across HMR (F3), cannot hold idle sockets for autosuspend to kill (F2/F4), and behaves identically in `next dev`, Vercel Fluid Compute, and Workers. When a package calls `.transaction()` — which typechecks on HTTP but throws at runtime — move that package to `@howells/neon/pool`. Avoid `drizzle-orm/neon-serverless` (WebSockets); enforce the ban by merging `createOxlintConfig()` from `@howells/neon/lint` into the repo's `oxlint.config.ts`.

### Use `@howells/neon`

HTTP default (app data access):

```ts
// packages/db/src/client.ts
import { createHttpDb } from "@howells/neon/http";
import { getDatabaseUrl } from "@your-scope/env";

import * as schema from "./schema";

export const db = createHttpDb({ url: getDatabaseUrl(), schema });
export type Db = typeof db;
```

Hardened `pg` pool (sessions, interactive transactions, `LISTEN/NOTIFY`):

```ts
// packages/db/src/client.ts
import { createPooledDb } from "@howells/neon/pool";
import { getDatabaseUrl } from "@your-scope/env"; // pooled URL

import * as schema from "./schema";

export const db = createPooledDb({ url: getDatabaseUrl(), schema });
```

On Vercel Fluid Compute, pass `onPoolCreated: attachDatabasePool` from `@vercel/functions` unless the code relies on `SET LOCAL` continuity across queries.

**Retry safety:** the default matcher retries only connection-establishment failures (the request never reached the server, so writes cannot double-apply). Mid-flight retries (`fetch failed` / `ECONNRESET`) are opt-in via `retryDbRead` or `createResilientFetch({ isRetryable: isTransientNeonError })` for reads and idempotent work only. Non-connection SQLSTATEs are never retried.

### Migrations

Run `drizzle-kit` against `DIRECT_DATABASE_URL` — never the pooler. `@howells/neon/kit` enforces this with an endpoint assertion:

```ts
// drizzle.config.ts
import { neonKitConfig } from "@howells/neon/kit";

export default neonKitConfig({
  directUrl: process.env.DIRECT_DATABASE_URL ?? "",
  schema: "./packages/db/src/schema.ts",
});
```

### Dev workflow

- For valuable data, create a long-lived `dev` branch in Neon (`neonctl branches create --name dev`) and point local `.env.local` at it so destructive schema work never hits production.
- Throwaway experiments can run against a single branch; the hardened client absorbs cold starts.
- Skip Neon Local (Docker proxy) unless per-PR ephemeral databases become an actual requirement.
- Handle autosuspend cold starts with retries + `connect_timeout=15` rather than disabling suspend.

### Driver notes

- Remove deprecated `fetchConnectionCache` references (always on since driver 0.9).
- Call `neon()`'s returned query function as a tagged template (`` sql`…` ``) or `.query(text, params)`, never `sql("...", [])`.
