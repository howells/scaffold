---
title: "Agent workflow"
description: "How agents work in a repo: AGENTS.md, shared home docs, installed skills, root commands, Git hooks, and progress records."
---

# Agent workflow

The model owns the development loop. Repo instructions supply local constraints; installed skills supply specialist methods.

## AGENTS.md

Every repo has one instruction file, `AGENTS.md`, and no `CLAUDE.md`. Claude Code reads `AGENTS.md` when a directory has no `CLAUDE.md`, and Codex reads `AGENTS.md` already, so a second file or symlink is duplication that drifts. Delete any `CLAUDE.md` a repo still carries. A nested `AGENTS.md` that `next dev` writes is machine-written: commit it, don't curate it.

`AGENTS.md` should cover:

- what the project is, in one line
- how to run, test, and deploy it, with real commands
- non-obvious layout
- domain terms and constraints only this project can supply
- links to deeper `docs/` pages
- an `## Agent skills` footer pointing to the shared house operational docs in `~/Sites/home/docs/agents/`:
  - **Issue tracker:** workspace and team key, pointing to `~/Sites/home/docs/agents/issue-tracker.md`
  - **Triage labels:** pointing to `~/Sites/home/docs/agents/triage-labels.md`
  - **Domain docs:** single-context or multi-context, pointing to `~/Sites/home/docs/agents/domain.md`

Keep `AGENTS.md` short, direct, and operational (under 300 words, linking `docs/` pages when irreducible detail is larger). Leave out anything global `AGENTS.md` already states (working on `main` without PRs, shipping without asking, other people's uncommitted work, bounded test runners, PID-only process stopping, disk/CPU checks, cheap-model delegation, release cadence, Paper-only decks), any version numbers in prose, and any incident stories. An "ask first" line belongs there only for something particular to the project, such as live client data, a permanent publish or a paid run.

## Installed skills

Let the coding assistant handle normal investigation, planning, implementation, testing, review, and verification. Use globally installed skills when their method changes the work — never vendor them into product repos or paste their procedures into `AGENTS.md`.

[Development skills](./development-skills.md) maps the current engineering flow, Howells specialists (`~/Sites/skills`), and stack-specific skills. List the available skills, then install only the ones you need by name. This example installs just `research` globally.

```bash
npx skills@latest add howells/skills --list
npx skills@latest add howells/skills --skill research --global
```

## AI, Mastra, and MCP

For AI-capable repos, keep the agent surface explicit:

- keep model IDs (including embeddings) in one repo-local `models.ts` over OpenRouter
- use the OpenRouter Decisions API (`openrouter-decisions` skill) for bounded classification, routing, moderation, and gating judgments
- use the `fieldwork` skill and Fieldwork MCP for web research in agent sessions, and `@howells/fieldwork-sdk` for application code and batches
- use `@howells/motif-sdk` / `@howells/motif-cli` for fal.ai image generation and media utilities
- use Mastra in `packages/mastra` only when the repo needs multi-step agents, workflows, memory, or observability; use `toolpick` inside a Mastra `inputProcessor` once an agent exceeds ~10–15 tools
- use `packages/mcp` only for a standalone read-only MCP server without Mastra
- validate model IO and tool schemas with `zod`

Verify Mastra APIs against installed package docs (`node_modules/@mastra/*/dist/docs`) before writing code. For broader agent-facing software design, use [agentsurface.dev](https://agentsurface.dev) and [Agentic Development](./agentic-development.md).

## Root scripts agents should expect

Agents should be able to rely on:

- `pnpm dev`
- `pnpm build`
- `pnpm lint`
- `pnpm lint:fix`
- `pnpm typecheck`
- `pnpm test`

Record any deliberate variation in `AGENTS.md`. See [package.json: scripts and versions](./package-scripts.md) for the banned script list.

## Git hooks

Hooks stop formatting drift without slowing down commits or mutating logic:

- `pre-commit`: `pnpm lint-staged` running `howells-oxfmt --write` (format-only, never `howells-fix`, never `lint` or `typecheck`)
- No `pre-push` hook and no `prepush` script — run `pnpm typecheck`, `pnpm lint`, and `pnpm test` explicitly before pushing
- Never auto-commit from repo automation

## Code review stance

Agent-driven review prioritizes regressions, behavioural changes, structural simplification (`fettle`), missing validation, test gaps, and config drift — not taste-based nitpicks.

## Documentation and progress

- `AGENTS.md` owns concise operational rules
- `GLOSSARY.md` owns durable product language and invariants
- ADRs and specs own lasting decisions or contracts
- Linear owns active issues, specs, and handoff state (GitHub hosts code only)
- temporary plans are deleted or folded into a durable home once work closes
- docs describe the current system, not historical migration stories

## Product direction

When asked, start with the user's decisions, project docs and existing checks. Code shows what happens today. Label any inference about why. Propose a short draft in chat and ask only about unresolved choices. Record only what the user has endorsed.

Update the existing source in place. If a recurring decision has no home, use whichever root file helps. Both are optional.

- `PRINCIPLES.md` records a lasting trade-off, why it matters and a tempting choice it rules out.
- `GOALS.md` names the outcome for the product or subsystem, how to check it and what mustn't get worse. Include a target only if agreed. A human judgement can be the check.

Link to decisions and evaluations instead of copying them. Keep house engineering defaults out of product principles.

## Checkout ownership

Work in the project's existing checkout and follow [Checkout Coordination](./worktree-coordination.md). Use a worktree only when concurrent work would edit the same files, and remove the worktree and its branch once merged.

## Environment discipline

Never read `process.env` ad hoc throughout app code. Centralize env access in `packages/env` with `@howells/envy`, keep `.env.example` in sync, scope Turbo task env narrowly, and verify provider env with Envy before manual deploys.
