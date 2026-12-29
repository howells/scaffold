---
name: scaffold
description: Start a Howells project, answer questions about house defaults, or help define product principles and goals. Audit or align an existing repo only when asked.
---

# Scaffold

Apply the house defaults when starting a new project, unless a deliberate exception is recorded. On an existing repo, audit or align only when explicitly asked, and preserve coherent local architecture.

## Sources and precedence

1. **Bundled references (`references/*.md`):** default source when installed as a skill. Load only the files the current task needs; do not copy Scaffold docs into the target repo.
2. **Local canonical repo (`~/Sites/scaffold/docs/`):** prefer when working inside Scaffold itself or when explicitly checking uncommitted baseline edits. Note the path layout: root pages live at `docs/<name>.md` and reference pages at `docs/reference/<name>.md`.
3. **Published docs:** `https://scaffold.danielhowells.com/docs/overview` (machine-readable: `https://scaffold.danielhowells.com/llms.txt` and `/llms-full.txt`; repo: `https://github.com/howells/scaffold`). Use as the canonical link for human readers or when bundled references are unavailable.

## References

### Create path

- `references/getting-started.md` — new-project setup sequence and baseline file list
- `references/repo-archetypes.md` — choosing single-package vs monorepo, product app, library, worker, AI pipeline, or native Apple shape
- `references/config-snippets.md` — concrete starting files (`package.json`, `pnpm-workspace.yaml`, `turbo.json`, `vercel.json`, Vitest, lint, hooks, Envy, Neon, `AGENTS.md`)
- `references/package-boundaries.md` — workspace package layout and dependency direction
- `references/package-scripts.md` — fixed `package.json` script vocabulary and banned script names

### Package & tool choice

- `references/stack-decisions.md` — major-version lane and core toolchain policy
- `references/stack-in-practice.md` — what services, packages, and skills active repos currently run
- `references/default-dependencies.md` — library pick for a specific task and install sets
- `references/shared-package-candidates.md` — established vs retired `@howells/*` packages and what stays repo-local
- `references/principles.md` — philosophy behind defaults when explaining or challenging a rule

### Capabilities (load only what the project uses)

- `references/architecture-defaults.md` — app, API seam, WorkOS auth, and AI layout
- `references/neon.md` — Neon failure modes, driver choice, and `@howells/neon` setup
- `references/ui-projects.md` — Patternmode starting point, overlays, and intent-based preloading
- `references/agentic-development.md` — OpenRouter Decisions, Fieldwork, Mastra, `toolpick` (`inputProcessor` pattern), workflows, and MCP
- `references/deployment-defaults.md` — light native `main`-only Vercel builds, Railway, and Envy preflight
- `references/npm-publishing.md` — npm OIDC publishing via GitHub Actions and disabling Actions elsewhere

### Agent workflow

- `references/agent-workflow.md` — `AGENTS.md`, shared `~/Sites/home/docs/agents/*` links, hooks, and skills
- `references/development-skills.md` — routing work through installed engineering, specialist, and stack skills
- `references/worktree-coordination.md` — checkout ownership, when worktrees are warranted, and cleanup

### Audit

- `references/launch-checklist.md` — pre-release and standardization audit checklist

## Mode routing

When asked to establish or update product principles or goals, follow **Product direction** in `references/agent-workflow.md`. For that request alone, skip project setup, audit and their reporting steps.

1. **Targeted lookup** (question about a single default, snippet, or package choice): load only the matching reference, answer directly, and stop.
2. **Create mode** (starting a new project): follow **Create Mode** below.
3. **Standardize / audit mode** (only when the user explicitly asks to audit or align an existing repo): follow **Standardize Mode** below.

Ask one concise question only when the project archetype, target repo, or an intended deviation is genuinely unclear.

## Create Mode

Load `references/getting-started.md`, `references/repo-archetypes.md`, and `references/config-snippets.md`, plus only the capability references the project needs:

1. Choose the lightest archetype that fits (keep a single-purpose tool, library, or docs site as one package until a second concern earns a monorepo).
2. Define the minimal workspace/package graph and select only the dependencies required by that archetype.
3. Generate the baseline files listed in `references/getting-started.md` from `references/config-snippets.md`.
4. Record any deliberate deviations in `docs/adr/` rather than leaving them implicit.
5. In **planning**, propose the verification commands; in **implementation**, run the applicable checks (`pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test`) and report passes, failures, or explicit blockers.

## Standardize Mode

Only when explicitly requested on an existing repo:

1. Inspect existing project files first (`package.json`, `pnpm-workspace.yaml`, `turbo.json`, `oxlint.config.ts`, `oxfmt.config.ts`, `tsconfig.json`, app/package folders, `AGENTS.md`, `vercel.json` / `vercel.ts`). Note: Oxlint reads only `oxlint.config.ts` / `.mts`; a `.mjs` or `.json` file means the preset never loaded.
2. Detect the current stack and deliberate deviations.
3. Compare only applicable areas against the baseline and separate required fixes from optional alignment.
4. Preserve intentional, coherent local conventions; apply scoped changes only where asked, and run the applicable verification checks after editing.

## Output

- **Planning:** chosen or detected archetype, package graph (or single-package layout), stack decisions, files to create/change, dependency changes, verification commands to run, and intentional deviations.
- **Implementation:** files changed, baseline decisions applied (archetype, package boundaries, script vocabulary), deviations preserved, actual verification results (or explicit blockers), launch-checklist gaps if auditing, and remaining setup steps.

## Guardrails

- Add UI, database, AI, MCP, or monorepo machinery only when the archetype needs it.
- Link to `https://scaffold.danielhowells.com/docs/overview` rather than copying Scaffold docs into target repos.
- Name the tradeoff before proposing any replacement of a project's deliberate choices.
