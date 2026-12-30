---
title: "Default dependencies"
description: "Package defaults for framework, data, lint, config, UI, and AI work."
---

# Default dependencies

These defaults come from direct manifests in active TypeScript repos.

## Every repo

Install by default:

- `@howells/lint`
- `@howells/typescript-config`
- `turbo` (monorepos)
- `typescript`
- `husky`
- `lint-staged`
- `tsx`
- `vitest`

Add when applicable:

- `@howells/envy` when the repo has runtime environment variables
- `knip` as an optional devDependency in larger repos for on-demand dead-code and dependency audits (`pnpm exec knip`, never a named `package.json` script)
- `ultracite` only when developing lint presets inside `@howells/lint`

## Every UI repo

Default UI dependencies:

- `motion` (import from `motion/react`) and `@howells/motion`
- `lucide-react`
- `zod`
- `cn` (from `shadcn-ui/cn` for conditional classes and Tailwind v4 merging)
- `sonner`
- `@tanstack/react-query` when the UI talks to server state
- `nuqs` when the UI has meaningful URL state

Common additions: `next-themes`, `date-fns`, `usehooks-ts`.

### Next.js UI repos

- `next`, `react`, `react-dom`, `tailwindcss`, `@tailwindcss/postcss`
- When exporting shared UI, add test tooling: `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@playwright/test` (and `storybook` + `@storybook/react-vite` only for complex shared UI packages)

## Shared UI package baseline

- `@base-ui/react` (default primitive layer; use unified `radix-ui` only on a deliberate Radix opt-out, never split `@radix-ui/*`)
- `class-variance-authority`
- `@blossom-carousel/react` (replaces `embla-carousel-react` for new carousels)
- `react-day-picker`
- `vaul`

## Library picks by task

Name the task before the library. When a repo already uses a working competitor, leave it until the repo is next worked on.

| Task | Pick |
| --- | --- |
| Accessible primitives: dialogs, popovers, menus, selects | `@base-ui/react` |
| Command menu (⌘K) | `cmdk` |
| Toasts | `sonner` |
| Drawers and bottom sheets | `vaul`, through the repo's UI package |
| Stacked sheets and drill-in panels | `@patternmode/stacksheet` |
| Thumbnail-to-expanded media | `@patternmode/aperto` |
| Data grids and faceted filters | `@patternmode/datagrid`, `@patternmode/filters` |
| Carousels | `@blossom-carousel/react` |
| Date pickers | `react-day-picker` |
| One-time code inputs | `input-otp` |
| Forms | `react-hook-form` with `zod` |
| Animation: springs, layout, enter and exit | `motion` + `@howells/motion`; plain CSS transitions for hovers and fades |
| Tailwind enter and exit keyframes | `tw-animate-css` |
| Animated numbers | `@number-flow/react` |
| Animated text | `torph` |
| Syntax highlighting | `shiki` |
| Streaming Markdown from a model | `streamdown` |
| Open Graph images | `ImageResponse` from `next/og` |
| Node graphs and canvases | `@xyflow/react` |
| 3D scenes | `three` with `@react-three/fiber` |
| 3D globes | `cobe` |
| Engraved / editorial charts | `@howells/hairline` |
| Dashboard charts | `recharts` |
| Bespoke data visualisation | individual `d3-*` modules |
| Live streaming charts | `liveline` |
| Data tables | `@tanstack/react-table` |
| Long lists and large tables | `@tanstack/react-virtual` |
| Drag and drop | `@dnd-kit/core` with `@dnd-kit/sortable` |
| Server state | `@tanstack/react-query` |
| Shared client state | `zustand` |
| URL state | `nuqs` |
| Class names | `cn` |
| Component variants | `class-variance-authority` |
| Theme switching without a flash | `next-themes` |
| Tuning panels during development | `dialkit`; `leva` inside React Three Fiber scenes |

Common mismatches:

- Hand-built toast or modal-based toast → `sonner`.
- `<div>` dropdown or dialog with manual focus handling → `@base-ui/react`.
- Number animated by re-rendering text → `@number-flow/react`.
- List of 1,000+ rows rendered directly → `@tanstack/react-virtual`.
- Shared state prop-drilled across many components → `zustand`.
- Nested ternary class strings → `cn` or `class-variance-authority`.
- Chart library bent into an editorial graphic → `@howells/hairline` or `d3-*`.

## App data layer

Install only when the repo needs persistence or runtime env:

- `drizzle-orm`, `drizzle-kit`, `@howells/neon` (wraps `@neondatabase/serverless` and `pg`)
- `@tanstack/react-query`, `zustand`, `nuqs`
- `@howells/envy`
- Opt-in same-workspace typed API: `@trpc/server`, `@trpc/client`, `@trpc/tanstack-react-query`

## Media and storage

- **Image generation, editing, and media utilities:** `@howells/motif-sdk` (Node/app code), `@howells/motif-cli` (scriptable/agent CLI).
- **File storage:** `@materialinstruments/r2` in Material Instruments projects, `files-sdk` with its R2 adapter elsewhere.

## AI, search, and agent orchestration

- **Model calls & bounded decisions:** `ai`, `@openrouter/ai-sdk-provider`, `zod`, and OpenRouter's Decisions API for bounded classification/routing/moderation/extraction judgments (see `openrouter-decisions` skill). Model IDs (including embeddings) live in one repo-local `models.ts`.
- **Web search, crawl, extraction, and document parsing:** `@howells/fieldwork-sdk`.
- **Agent orchestration (only when multi-step agents/workflows/memory are needed):** `@mastra/core`, `mastra`, plus `@mastra/memory`, `@mastra/pg`, `@mastra/observability` only when used.
- **Dynamic tool selection (>10–15 tools on an agent):** `toolpick` (wrapped in a Mastra `inputProcessor`; see [Agentic Development](./agentic-development.md)).
- **Standalone MCP server:** `@modelcontextprotocol/sdk`.
- **Direct AI providers (`@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/google`):** escape hatch only for capabilities OpenRouter lacks.

## Suggested install sets

### New non-UI monorepo

```bash
pnpm add -D @howells/lint @howells/typescript-config husky lint-staged turbo typescript tsx vitest
```

### New Next.js UI monorepo

```bash
pnpm add -D @howells/lint @howells/typescript-config husky lint-staged turbo typescript tsx vitest
pnpm add next react react-dom tailwindcss @tailwindcss/postcss motion @howells/motion lucide-react zod cn sonner @tanstack/react-query next-themes date-fns usehooks-ts nuqs @howells/envy
```

### New full-stack product app

```bash
pnpm add next react react-dom tailwindcss @tailwindcss/postcss motion @howells/motion lucide-react zod cn sonner @tanstack/react-query nuqs drizzle-orm @howells/neon @howells/envy
pnpm add -D drizzle-kit
```

### Optional capabilities

```bash
# Same-workspace typed API (opt-in)
pnpm add @trpc/server @trpc/client @trpc/tanstack-react-query

# AI + web search/extraction + image generation
pnpm add ai @openrouter/ai-sdk-provider @howells/fieldwork-sdk @howells/motif-sdk zod

# Agent orchestration + dynamic tool selection
pnpm add @mastra/core mastra toolpick @modelcontextprotocol/sdk
```

Install only the entries required by the repo archetype.
