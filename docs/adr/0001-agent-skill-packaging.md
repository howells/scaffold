---
title: "Agent skill packaging"
description: "Why Scaffold has one canonical documentation tree and thin platform wrappers."
---

# Agent skill packaging

Project Docs are canonical. One generated Agent Skill Distribution exposes them through thin platform wrappers.

## Considered options

- Maintain separate hand-written skills for each coding assistant.
- Maintain the Project Docs as the source of truth, with generated references consumed across coding assistants.

Separate hand-written skills were rejected because they would drift as the Scaffold Baseline changes.

## Consequences

`pnpm sync:skill` generates `skills/scaffold/references/` from `docs/` and rewrites out-of-bundle ADR links to published URLs. No generated reference is maintained by hand, and `pnpm test` verifies both sync and link integrity inside the generated bundle.

- **Claude Code, Antigravity, Cursor, OpenCode, Gemini CLI, Grok Build:** read `skills/scaffold/SKILL.md` and `skills/scaffold/references/` directly (installed globally via `npx skills add howells/scaffold`).
- **Codex:** reads `skills/scaffold/SKILL.md`, `skills/scaffold/references/`, and `skills/scaffold/agents/openai.yaml`.
