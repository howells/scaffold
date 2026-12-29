---
title: "Agentic development"
description: "The reference for repos with agent-facing behaviour: OpenRouter Decisions, Fieldwork, Mastra, toolpick, workflows, memory, traces, and MCP."
---

# Agentic development

Use this reference for agent-facing behaviour, bounded decision gates, tools, workflows, memory, traces, MCP, or long-running AI jobs.

## Source of truth

[agentsurface.dev](https://agentsurface.dev) is the broader reference for making software legible and callable by agents (APIs, CLIs, MCP, discovery, auth, errors, tool design, retrievability, orchestration, testing, evaluation). Invoke the `surface` skill when auditing or scaffolding those surfaces rather than copying that guidance into product repos.

## Pick the lightest AI primitive that fits

Do not add an agent framework for a single prompt, a deterministic pipeline, or a bounded judgment:

1. **Bounded judgment (classification, routing, triage/dismissal gates, grounding checks, moderation, bounded extraction, image `Box` location):** use the **OpenRouter Decisions API** (invoke the `openrouter-decisions` skill). Test the scores on representative positives, negatives and borderline cases. Set thresholds in code according to the cost of each kind of mistake. Record which cases remain untested.
2. **Simple model completion or structured generation:** use `ai`, `@openrouter/ai-sdk-provider`, `zod`, and a model from the repo's `models.ts`.
3. **Web search, crawl, structured extraction, or document parsing:** use **`@howells/fieldwork-sdk`** in code or the Fieldwork MCP server in an agent session before wiring provider SDKs directly.
4. **Image generation, editing, upscaling, or media utilities:** use **`howells/motif`** (`@howells/motif-sdk` / `@howells/motif-cli`).
5. **Multi-step tool-using agents, durable workflows, memory, or Studio inspection:** add **Mastra** in `packages/mastra`.

Fix known workflow steps in ordinary code; put an agent only where the next step genuinely depends on an unpredictable result. Start with one agent and focused tools before introducing workflows or multi-agent delegation.

Before choosing or changing a model, find the relevant [Formguide ranking](https://formguide.dev/llms.txt). Check `refreshedAt`, compare quality with cost or latency and confirm the provider serves the model. Record the evidence alongside the repo’s model choice. Flag an unavailable ranking.

For factual decisions, check that the evidence applies to the exact item and claim before accepting the result. A document for a related variant cannot establish a missing specification. Return an explicit unknown when support is missing and test a plausible wrong match.

## Mastra rules

Use the `mastra` skill before writing Mastra code and `mastraudit` when reviewing an existing package. Mastra changes quickly — never trust model memory for constructor signatures, imports, storage, memory, workflows, or processors.

Lookup order:

1. Read embedded docs under `node_modules/@mastra/*/dist/docs/` when installed.
2. Inspect installed types and source if embedded docs don't answer the question.
3. Fall back to remote docs via the `mastra` skill when packages are not yet installed.

Mastra model strings take `"openrouter/${models.<job>}"` from the repo's `models.ts`. Keep `packages/mastra` ESM (`"type": "module"`, ES2022-compatible tsconfig).

## Preferred package boundary

```text
packages/
  mastra/      # agents, tools, workflows, memory, storage, observability, processors, Mastra MCP server
  mcp/         # only a standalone read-only MCP server without Mastra
  sessions/    # app-facing job/session orchestration when needed
```

Organise a substantial `packages/mastra` by runtime concern: `index.ts`, `agents/`, `tools/`, `workflows/`, `schemas/`, `prompts/`, `runtime/`, `observability/`, `scorers/`, `processors/`, `mcp/`. Keep `index.ts` as the Mastra registration point and expose deliberate package exports so app code never imports Mastra internals.

## Agent design & `toolpick` dynamic tool selection

Use agents for open-ended reasoning with tools; use workflows for defined multi-step processes.

Good agents have:

- stable machine ids (`source_analyst`), human-readable names, and one clear responsibility
- instructions loaded from prompt modules
- explicit tool registration, conservative `maxSteps`, and memory only when thread history genuinely matters
- background-task config only when slow tools need it

### Dynamic tool selection with `toolpick`

Once an internal Mastra / AI SDK agent exceeds **~10–15 tools**, attaching the full catalog on every turn wastes tokens and degrades tool choice. Use **`toolpick`** (hybrid BM25 + TF-IDF, or `combined` with an OpenRouter embedding model from `models.ts`, plus `relatedTools` for prerequisite/follow-up chains and automatic escalation on misses) to expose ~5–8 active tools per step.

**Critical Mastra integration gotcha:** Do **not** pass `toolpick`'s `index.prepareStep()` straight to Mastra's `options.prepareStep`:

1. Mastra appends `PrepareStepProcessor` _after_ all `inputProcessors`, which overwrites terminal guard processors (such as final-step answer guards).
2. Mastra passes `MastraDBMessage[]` (`content: { format: 2, parts: [...] }`), which `toolpick`'s default `extractQuery` does not parse on step 0.

Instead, wrap `createToolIndex(...)` inside a dedicated Mastra **`inputProcessor`** placed _before_ guard processors, extract text from `MastraDBMessage` parts, keep core tools always active outside the dynamic index, declare `relatedTools` for dependency chains, and preserve canonical tool declaration order for stable prompt prefixes.

For external MCP servers (`tools/list` is static per client), either keep the public surface tightly curated or expose a read-only `toolpick`-backed discovery meta-tool (`search_tools` / `search_actions`) when the catalog is large.

## Tool design

Tools should be intent-shaped, not generic transport wrappers:

- use `createTool` with `verb_noun` ids (`analyze_source`, `compile_prompt`), purpose-led descriptions, Zod input/output schemas, deterministic errors, and compact outputs
- avoid broad `httpRequest` / `runSql` tools unless the product explicitly requires and sandboxes them
- keep shared schemas in `schemas/` or domain packages so app code can import the contract
- use `@howells/fieldwork-sdk` for web retrieval/parsing and `@howells/motif-sdk` / `@howells/motif-cli` for image generation (keep durable storage separate via R2 / Stow)

## Workflows

Use Mastra workflows for ordered, parallel, or repeated steps:

- explicit kebab-case ids, Zod input/output schemas, atomic domain steps, and `.commit()`
- `.parallel()` for safe independent steps and `.foreach()` with bounded concurrency
- state and event tracing persisted alongside the product job store
- deterministic domain logic stays in a domain package called by the step, not buried inside workflow glue

## Runtime and app integration

Keep user-facing apps decoupled from the Mastra runtime:

- **local mode:** app service enqueues a job and drains an in-process runner
- **remote mode:** app service dispatches via authenticated HTTP route returning `202 Accepted`
- **durable execution:** when runs must outlive a request, keep product-owned idempotency, typed suspend/resume, bounded retries, and cancellation
- **UI status:** reads persisted job/session state and trace events, never private Mastra internals

App routes validate auth and parse bodies with Zod, never constructing raw Mastra calls in React components.

## Storage, memory, and observability

Add durable storage and memory only when workflow state, thread continuity, traces, or Studio inspection require it:

- Postgres (`@mastra/pg` with a standard pooled `pg` config, `max >= 2` so batch writes don't deadlock; or Upstash when serverless cannot hold connections) for durable storage; in-memory/fake drivers for tests
- **Langfuse** for LLM observability alongside product-visible workflow events (`started`, `step complete`, `failed`, `complete`)
- scorers only where quality gates are part of the product

## Environment and scripts

Validate runtime env through `@howells/envy`. Keep package scripts inside the standard vocabulary (`dev`, `build`, `typecheck`, `lint`, `test`, plus `deploy:*` where deployed).

## Testing

Test registration and contract invariants with fake drivers so unit tests stay fast and offline:

- expected agents, tools, workflows, and `relatedTools` keys all resolve cleanly
- `toolpick` selects compact per-step tool sets with required dependencies and escalates on misses
- workflows execute end to end against fake drivers and emit ordered trace events
- invalid inputs fail loudly with structured errors

Real provider calls belong in integration evals or manual Studio verification, not the default unit suite.

## Anti-patterns

Avoid:

- using a generative LLM prompt-and-parse call where OpenRouter Decisions fits
- adding Mastra for a single prompt or burying Mastra runtime code in a Next.js route
- dumping 30+ tools on an agent without `toolpick` (or wiring `toolpick` via `options.prepareStep` instead of an `inputProcessor`)
- exposing broad transport tools instead of intent-shaped tools
- skipping `.commit()` on workflows
- writing raw model strings instead of importing `models.ts`
- relying on model memory for Mastra APIs instead of installed docs
