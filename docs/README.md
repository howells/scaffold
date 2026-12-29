---
title: "Overview"
description: "Where to start a new project or check an existing one for drift and deliberate exceptions."
---

# Scaffold

**New project.** Follow [Getting started](./getting-started.md). Choose a [repo archetype](./reference/repo-archetypes.md) before adding tools or packages.

**Existing project.** Start with local decisions and working behaviour. Compare only the relevant parts against [Stack decisions](./reference/stack-decisions.md) and the references below. [Stack in practice](./reference/stack-in-practice.md) describes what other projects use. Keep deliberate exceptions, such as [this site's single-package setup](./adr/0002-scaffold-repo-deviations.md). Report drift before changing anything.

## Sections

- [Principles](./principles.md)
- [Getting Started](./getting-started.md)
- [Stack Decisions](./reference/stack-decisions.md)
- [Stack in Practice](./reference/stack-in-practice.md)
- [Architecture Defaults](./reference/architecture-defaults.md)
- [Repo Archetypes](./reference/repo-archetypes.md)
- [Package Boundaries](./reference/package-boundaries.md)
- [Deployment Defaults](./reference/deployment-defaults.md)
- [npm Publishing](./reference/npm-publishing.md)
- [Neon](./reference/neon.md)
- [Default Dependencies](./reference/default-dependencies.md)
- [Config Snippets](./reference/config-snippets.md)
- [package.json: Scripts and Versions](./reference/package-scripts.md)
- [UI Projects](./reference/ui-projects.md)
- [Shared Package Candidates](./reference/shared-package-candidates.md)
- [Agent Workflow](./reference/agent-workflow.md)
- [Development Skills](./reference/development-skills.md)
- [Checkout Coordination](./reference/worktree-coordination.md)
- [Agentic Development](./reference/agentic-development.md)
- [Launch Checklist](./reference/launch-checklist.md)

## Agent skill

The [Scaffold skill](https://github.com/howells/scaffold/tree/main/skills/scaffold) uses the [Markdown index](https://scaffold.danielhowells.com/llms.txt). Follow a link for one page, or request any docs page with `Accept: text/markdown`.

## What this standard optimises for

- Low config drift across active repos
- Fast project setup without re-deciding toolchain basics
- Correctness over cleverness
- Shared UI primitives without flattening project identity
- Short agent instructions that prevent ambiguity and drift
- Reusable skills that stay independent when they solve cross-repo agent problems
