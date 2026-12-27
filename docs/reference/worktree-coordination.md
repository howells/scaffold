---
title: "Checkout coordination"
description: "Local-checkout-first operation across coding harnesses, when a worktree is warranted, and safe cleanup rules."
---

# Checkout coordination

Work directly in the project's existing checkout (`~/Sites/<project>`) by default across Claude Code, Codex, T3 Code, and other harnesses. Commit and push straight to the default branch, with no feature branches or pull requests unless someone outside the project has to review.

Give a delegated agent, subagent, or new thread its own Git worktree **only when it will edit the same files as other work running at the same time**, or when the user explicitly requests isolation. Read-only, scheduled, and check-only tasks never get a worktree. Before creating a worktree or starting heavy parallel work, check free disk space, memory pressure, and CPU load, and adjust concurrency accordingly.

## One writer per checkout

Before editing, inspect the checkout's current branch, local changes, and whether another session is actively editing the repo. An idle window is not proof that its work is abandoned.

- Parallel work across different projects is fine.
- Within one project checkout, use read-only helpers or explicitly non-overlapping file edits under one lead session; helpers must not switch branches, stage, commit, reset, stash, or clean up independently.
- Never switch branches, stash, discard, reset, or move someone else's uncommitted edits to make room for a new task. Inspect and preserve existing changes before pulling or switching.

## Handoffs and process hygiene

- Record checkout path, branch and commit, dirty/untracked state, checks already run, and exact remaining action when handing off.
- A stash is emergency transport, not durable task state; never apply or drop an unfamiliar stash.
- Stop only background processes you started, by the PID you recorded when starting them — never kill processes by name (`pkill -f "next dev"`, `killall node`) or by port, because concurrent sessions on the same Mac share those commands.

## Worktree creation and cleanup

- When a worktree is justified (concurrent overlapping edits or explicit request), create it under a dedicated path with a unique branch from the agreed base.
- Git's registry (`git worktree list --porcelain`) is authoritative; do not delete or relocate active worktrees belonging to another session.
- Once work lands on `main`, remove the worktree (`git worktree remove`) and delete its retired branch (after verifying integration — squash merges need more than ancestry checks) so worktrees and duplicate `node_modules` do not accumulate.
- Never delete the primary checkout. Prune metadata only after safe removal.
