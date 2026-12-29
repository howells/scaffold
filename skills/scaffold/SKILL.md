---
name: scaffold
description: Start a project with Howells standards, audit an existing repo for drift, or migrate a requested part. Also use for questions about house defaults or product principles and goals.
---

# Scaffold

Use the current [Scaffold docs](https://scaffold.danielhowells.com/docs/overview). Fetch the [Markdown index](https://scaffold.danielhowells.com/llms.txt) and read only the pages the task needs. Link to the guidance you used. Keep it out of the target repo.

## New project

Follow [Getting started](https://scaffold.danielhowells.com/llms.mdx/docs/getting-started). Choose the smallest archetype that fits, then use the linked snippets for the capabilities needed now. Record deliberate exceptions. For a plan, name the checks. After setup, run them and report the results.

## Existing project

Only audit or migrate when asked. Read `AGENTS.md`, decision records (`docs/adr/`) and user-stated exceptions, then check the actual layout, configuration and behaviour against the relevant pages.

- **Audit** is read-only. Separate confirmed drift from deliberate exceptions and optional improvements. Cite repo evidence, explain the impact and suggest the smallest useful fix. Flag unclear intent.
- **Migration** changes only the requested scope. Preserve working architecture and explicit exceptions unless the user asks to revisit them. Run the affected checks and report what changed and what remains.

## Other requests

For a single question, answer from the relevant page and stop. For product principles or goals, follow [Product direction](https://scaffold.danielhowells.com/llms.mdx/docs/reference/agent-workflow#product-direction) without starting an audit.

## If the site is unavailable

Read the same [source docs on main](https://github.com/howells/scaffold/tree/main/docs) or a local checkout (`~/Sites/scaffold/docs/` when available). Identify the revision used. If you cannot confirm current guidance, say what's unverified, continue with repo evidence and defer changes that depend on it.
