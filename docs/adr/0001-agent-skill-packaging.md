---
title: "Agent skill packaging"
description: "How the installed skill finds current guidance without shipping a snapshot."
---

# Agent skill packaging

The [Project Docs](../README.md) define the Scaffold Baseline. The site publishes them as HTML and Markdown. The Agent Skill Distribution contains the workflow in `skills/scaffold/SKILL.md` and a Codex Skill Wrapper in `agents/openai.yaml`.

## Decision updated 29 December 2026

We retired the generated references. They matched the docs at install time but stayed frozen until the next skill update. Agents now follow the live [Markdown index](https://scaffold.danielhowells.com/llms.txt) to the pages they need.

The site tracks `main`. For a reproducible review, cite the source file at the reviewed Git commit. Offline, identify the checkout revision and disclose if its currency is unknown.
