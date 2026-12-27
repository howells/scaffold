---
title: "npm publishing"
description: "GitHub Actions is for publishing to npm and nothing else. The workflow, the one-time npm registration, and the traps that cost time."
---

# npm publishing

**GitHub Actions exists in these repos to publish to npm. It does nothing else.** No push triggers, no pull request checks, no scheduled jobs, no deploys. Checks run locally and web deploys build natively on Vercel. A repo that does not publish an npm package keeps Actions switched off.

That rule is a cost control as much as a policy. In September 2026 a `$20` monthly Actions budget with stop-usage enabled was exhausted mid-month by PR CI jobs across 28 repos, taking publishing offline for the entire organization at once and presenting as "the runners are dead". Check the organization budget before blaming a runner.

## Why publishing cannot be local

npm is closing unattended local publishing paths:

- bypass-2FA is being removed for local publishing
- granular access tokens drop to a seven-day lifetime
- granular tokens lose the ability to publish at all in **January 2027**

What survives is **trusted publishing** over OIDC, which works only from a hosted CI runner (GitHub Actions, GitLab CI, CircleCI cloud).

## Two halves, and the second one is the gate

A working release needs both:

1. `.github/workflows/release.yml` in the repo
2. a **trusted publisher registered on npmjs.com, per package**

Half two is easy to forget and fails with a misleading `404 Not found` on `PUT https://registry.npmjs.org/...` because the OIDC token carries no publish rights.

### Registering a package

Package page on npmjs.com → **Settings** → **Trusted Publisher** → **GitHub Actions**:

| Field             | Value                                     |
| ----------------- | ----------------------------------------- |
| Label             | `GitHub Actions release`                  |
| Organization      | the GitHub org or user that owns the repo |
| Repository        | the repo name                             |
| Workflow filename | `release.yml`                             |
| Environment name  | leave blank                               |
| Allow npm publish | **checked**                               |

Key rules on that form:

- **The fields are frozen once saved.** Always name the file `release.yml` so renaming never forces re-registration.
- **Check "Allow npm publish"** (npm labels it "not recommended" because it assumes a manual 2FA approval gate).
- **It cannot be scripted:** npm rejects non-browser calls and requires a security-key touch per package.
- **Set Publishing access to "Require two-factor authentication and disallow bypass 2fa tokens"** once trusted publishing is active.

## The workflow

Single-package repo. Monorepos take the same shape with a per-package tag pattern (`**@[0-9]+.[0-9]+.[0-9]+`, using `**` so scoped names with `/` match) and a step that resolves the package from the tag.

```yaml
name: Release

# A version tag ships a release. The tag is the record of what went out, and the
# job refuses to run when the tag and the manifest disagree. Renaming this file
# breaks publishing: npm's registration names the workflow by filename.
on:
  push:
    tags: ["v[0-9]+.[0-9]+.[0-9]+"]
  workflow_dispatch:
    inputs:
      dry_run:
        description: Run every check and pack the tarball, but do not publish
        type: boolean
        default: false

permissions:
  contents: read
  id-token: write # what npm exchanges for publish rights

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: pnpm/action-setup@v6
      - uses: actions/setup-node@v7
        with:
          node-version-file: .node-version
          cache: pnpm

      # Node 24 ships npm past the 11.5.1 floor trusted publishing needs.
      - name: Check npm can do trusted publishing
        run: |
          set -euo pipefail
          have=$(npm --version); need=11.5.1
          if [ "$(printf '%s\n%s\n' "$need" "$have" | sort -V | head -1)" != "$need" ]; then
            echo "::error::npm $have predates trusted publishing (need >= $need)"; exit 1
          fi

      - run: pnpm install --frozen-lockfile

      - name: Check the tag matches the version
        run: |
          set -euo pipefail
          version=$(node -p "require('./package.json').version")
          if [ "$GITHUB_EVENT_NAME" = "push" ] && [ "${GITHUB_REF_NAME#v}" != "$version" ]; then
            echo "::error::tag ${GITHUB_REF_NAME#v} does not match package.json $version"; exit 1
          fi
          echo "version=$version" >> "$GITHUB_OUTPUT"

      - run: pnpm typecheck
      - run: pnpm lint
      - run: pnpm test
      - run: pnpm build
      - run: pnpm pack --pack-destination "$GITHUB_WORKSPACE/release-artifacts"

      - name: Publish
        if: ${{ !inputs.dry_run }}
        run: npm publish "$GITHUB_WORKSPACE"/release-artifacts/*.tgz --provenance

      - uses: actions/upload-artifact@v7
        with:
          name: release-${{ steps.version.outputs.version }}
          path: release-artifacts/
          retention-days: 90
```

### Why `--provenance` is passed explicitly

Despite npm's docs claiming trusted publishing attaches provenance automatically, omitting `--provenance` produced no attestations in controlled runs (`{"error":"Not found"}`), whereas passing `--provenance` attached both the publish attestation and the SLSA provenance statement. Always pass it.

### Why it packs first

**Publish the packed tarball, never the workspace directory.** `npm publish` on a directory ships raw `catalog:` and `workspace:` specifiers and produces an uninstallable tarball; `pnpm pack` resolves them (`pnpm publish` also resolves them). Pack in every repo so the pattern is identical across single-package and monorepo layouts.

### Why there is no `--access`

`publishConfig` decides (`"publishConfig": { "access": "public" }`). Passing `--access` overrides it at the package level rather than version level, and omitting `publishConfig` causes new scoped packages to publish restricted by default.

### Verifying after publish

- **Poll patiently (up to ~6 minutes regardless of tarball size).** npm ingests publishes asynchronously, and the packument and resolver lag independently — even a 130 kB tarball can return 404 or `ETARGET` for over five minutes after publish succeeds.
- **Resolve anonymously** (no `Authorization` header, installed into a fresh consumer outside the workspace) to prove the package is genuinely public. Never use `npm access get status` on an OIDC runner (no token exists there).

## Repository Actions permissions

For repos that do not publish, turn Actions off (check `gh api /repos/<owner>/<repo>/pages` first if GitHub Pages uses Actions):

```sh
gh api -X PUT /repos/<owner>/<repo>/actions/permissions --input - <<'JSON'
{"enabled": false}
JSON
```

For repos that do publish, lock Actions down to GitHub-owned actions plus `pnpm/action-setup` and a read-only default token:

```sh
gh api -X PUT /repos/<owner>/<repo>/actions/permissions --input - <<'JSON'
{"enabled": true, "allowed_actions": "selected"}
JSON
gh api -X PUT /repos/<owner>/<repo>/actions/permissions/selected-actions --input - <<'JSON'
{"github_owned_allowed": true, "verified_allowed": false, "patterns_allowed": ["pnpm/action-setup@*"]}
JSON
gh api -X PUT /repos/<owner>/<repo>/actions/permissions/workflow --input - <<'JSON'
{"default_workflow_permissions": "read", "can_approve_pull_request_reviews": false}
JSON
```

## Release cadence & announcements

Release rarely: a change does not bump a package version; one release carries everything since the last, cut only when the owner asks or a consumer needs it now. Never cut a new major version without explicit sign-off. Announce breaking or scale-sensitive releases ahead of the tarball.

## Traps this rollout actually hit

- **Checks that fail on a fresh clone:** `typecheck` or type-aware `lint` before `build` fails when workspace packages import sibling `dist/` types. Give `lint` and `typecheck` a `^build` dependency where siblings resolve through built output.
- **Missing `allowBuilds` on pnpm 11:** pnpm 11 errors on unapproved build scripts (`esbuild`, `sharp`) on clean runners even when approved locally.
- **Dry runs that skip packing:** always pack the current version on `dry_run` so `workspace:`/`catalog:` resolution is exercised.
- **Unlisted published packages:** audit by manifest (`"publishConfig"`) rather than memory so no package lacks a release route.
- **Over-wide workspace gates:** in monorepos, scope release checks with `pnpm --filter "<name>..."` so an unrelated app or docs site cannot block a library release.
- **Missing `oxlint-tsgolint` on Linux:** declare it explicitly when type-aware lint runs on Linux runners rather than relying on macOS hoisting.
- **CLIs that construct API clients at module load:** validate flags and `--dry-run` before resolving API credentials.
- **Tests hitting live services or git history:** gate live-service tests cleanly (and prove the gate flips); pass `fetch-depth: 0` if tests read git history.
- **Platform-pinned packages (`"os": ["darwin"]`):** run the release job on a matching runner (`macos-latest`).
- **Orphaned required status checks:** when removing a CI workflow, remove its required-check entry from branch protection / rulesets in the same change.
- **Missing `repository.url`:** npm validates `repository.url` against the OIDC repo before attaching provenance and returns `422` on publish (a dry run never catches this). Check every published manifest.
- **Tag glob `*` does not match `/`:** monorepo tag triggers for scoped packages (`@scope/pkg@1.0.0`) must use `**@[0-9]+.[0-9]+.[0-9]+`.
- **`--if-present` hiding absent scripts:** log which checks actually ran on the published package; don't let `--if-present` hide a missing `typecheck` script.
