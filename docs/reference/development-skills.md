---
title: "Development skills"
description: "How to route development work through the installed engineering, Howells specialist, and stack-specific skills."
---

# Development skills

Checked in December 2026 against `~/Sites/skills` and the globally installed skill set. Skill availability changes; verify the installed name before relying on it in automation.

The coding assistant owns the normal development loop. Use a skill when its method changes the work, not merely because it is installed.

## Selection rules

- Start with the assistant's native investigation, planning, implementation, testing, review, and verification.
- Choose one primary skill for the task; add a supporting skill only for a distinct concern.
- Respect explicit-only invocation policies (`fettle`, etc.).
- Never vendor global skills into product repos or copy their procedures into `AGENTS.md`.
- Use framework and provider skills only when the project uses that stack.

## Engineering flow

| Need | Skills | Route |
| --- | --- | --- |
| Establish language and decisions | `domain-modeling`, `grilling` | Define domain terminology, invariants, ADRs, or stress-test an unresolved plan before building. |
| Research primary sources | `research`, `fieldwork` | Answer questions from primary sources/codebases (`research`) or run live-web search, crawl, extraction, and PDF parsing (`fieldwork`). |
| Design module seams | `codebase-design` | Use deep-module vocabulary for interface and architecture work. |
| Test-first implementation | `tdd` | Red-green-refactor for a seam or bug fix. |
| Diagnose failures | `diagnosing-bugs` | Evidence-driven loop for hard bugs and performance regressions. |
| Structural & diff review | `fettle`, `code-review`, `review` | `fettle` for strict structural simplification; `code-review` for standards + spec review since a base; `review` for verifying external/PR feedback before acting. |
| Cleanups & fail-fast | `failfast`, `unslop` | `failfast` to remove swallowed errors/fallbacks/test mocks in prod; `unslop` to strip machine-written tells without changing behaviour. |
| Git recovery & PRs | `salvage`, `takeover`, `file-pr`, `leaving-pr-comments` | Resolve conflicts or rescue stranded worktrees/branches (`salvage`), take over a branch/PR (`takeover`), or open/comment on PRs. |
| Orientation & planning | `memento`, `muster`, `rebalance` | `memento` for current task status; `muster` across concurrent/older sessions; `rebalance` to reprioritise a backlog around a goal. |

## Howells specialists (`~/Sites/skills`)

- **UI direction & craft:** `chiaroscuro` (Tailwind v4 design/polish), `maquette` (live variant exploration), `armature` (app shells with fixed chrome), `reflow` (responsive & mobile polish), `typecase` (type roles & scanner), `zoetrope` (web animation & zero-render drag gestures), `dial` (dev-only `/lab` live tuning panels), `componentize` (consolidate repeated UI & split god files).
- **Copy & naming:** `signage` (UI copy in audience words), `deslop` (rewrite synthetic prose), `nomen` (product/package naming + availability checks), `marginalia` (concise JSDoc on public exports), `writing-for-agents` (skills & `AGENTS.md`).
- **Decks, diagrams & media:** `paste-up` (all presentation decks in Paper — never build decks with another tool), `anatomy` (interactive isometric SVG explainers), `stageshow` (faux product UI demos), `rostrum` (Remotion product films), `reel` (short looping launch clips), `blender` (3D scenes/films), `motif` (fal.ai image/video CLI), `tilde` (local TTS), `stow` (public asset links + transforms).
- **Verification & launch:** `fieldtest` (evidence-backed rendered browser QA), `launch` (nine-lane pre-launch sweep), `climb` (multi-round blind hill-climbing with craft + taste models), `c-suite` (executive persona review), `product-description` (outside-in behavioural docs), `roughhouse` (shareable prototype links).
- **Browser & Mac automation:** `browse` (drive the user's real Chromium browser via MCP), `computer-use` (native Mac apps), `gog` (Gmail/Calendar/Drive/Docs/Sheets via CLI).
- **Agent & stack specialists:** `surface` (audit/scaffold agent-ready surfaces), `mastraudit` (runtime Mastra mistakes), `howells-lint` (wire `@howells/lint` so the `.ts` config actually loads).

These skills remain independent packages. Scaffold documents when to use them; it does not embed their procedures.

## Stack-specific skills

Use only when the repo uses that technology:

- `openrouter-decisions` — implement OpenRouter Decisions API models, pick primitives, probe thresholds
- `mastra` — current Mastra APIs, workflows, tools, memory, Studio, and Platform deploy (`mastraudit` to audit)
- `neon` / `neon-postgres` — Neon Postgres, branching, pooled vs direct, search, and cloud primitives
- `workos` — AuthKit, SSO/SAML, RBAC, webhooks, widgets
- `langfuse` — LLM tracing, datasets, experiments, evals
- `fieldwork` — live web search, crawl, extraction, PDF parsing
- `howells-lint` — `@howells/lint` setup and sweep
- `vercel-react-view-transitions` / `vercel-optimize` / `deploy-to-vercel` / `vercel-cli-with-tokens` — Vercel platform, cost/perf optimization, and React View Transitions
- `use-railway` — Railway services, workers, databases, and OTel logs
- `remotion-best-practices` — Remotion video rules (paired with `rostrum`)
- `write-swift` — modern Swift 6 value types, approachable concurrency, Swift Testing

Provider skills supplement the project's recorded architecture; they do not choose providers for it.
