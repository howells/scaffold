---
title: "UI projects"
description: "Patternmode as the starting point for UI: theme, motion, pattern components, perceived speed, and where Storybook earns its place."
---

# UI projects

[Patternmode](https://patternmode.com) is the starting point for every new UI. It is a live, tested, published catalogue in `~/Sites/patternmode` that owns the house theme, motion tokens, and pattern components. Scaffold documents when to use it; it does not carry a copy.

## Start a UI repo

```bash
pnpm create next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*" --use-pnpm
npx shadcn@latest init -d
npx shadcn@latest add https://patternmode.com/r/theme.json -y
pnpm add @patternmode/stacksheet @howells/motion
```

- `shadcn init -d` takes the current defaults: Base UI (`@base-ui/react`) and the `base-nova` preset.
- The theme item writes `app/globals.css` (light and dark tokens, radii, shadows, 14px body base with Inter's `cv` features) and adds the three faces: `inter-ui`, `@fontsource-variable/hedvig-letters-serif` and `@fontsource-variable/geist-mono`. Remove the Geist `next/font/google` wiring that `create-next-app` leaves in `app/layout.tsx`.
- Install components as npm packages pinned in the workspace catalog. Use the `@patternmode` shadcn registry namespace (`"registries": { "@patternmode": "https://patternmode.com/r/{name}.json" }`) only when a repo genuinely needs to vendor and edit a component's source.
- Set text with the theme's nine type roles (`type-hero` to `type-label`), described in the comments of `packages/theme/registry/theme/theme.css` in the Patternmode repo. Hedvig is for marketing at hero and display size only. Take durations, easings, and springs from `@howells/motion`.

## Pattern components

Use the package when the interface needs the pattern:

- `@patternmode/stacksheet` — typed stacked sheets, drill-in panels, and multi-layer modal flows
- `@patternmode/aperto` — thumbnail-to-expanded media transitions and lightboxes
- `@patternmode/datagrid` — virtualised, sortable data grids
- `@patternmode/filters` — faceted filter bars and tokenised query filters
- `@patternmode/deck` — card decks with finite or cyclic advance
- `@patternmode/scrollframe` — scroll areas with measured fades and movement controls
- `@patternmode/swatch`, `halo`, `channel`, `briolette`, `parquet` — colour display and picking
- `@patternmode/thumbnail` — framed images
- `@patternmode/verge` — controls that reveal on hover, focus, or touch
- `@patternmode/tags` — tags and tag inputs
- `@patternmode/status` — animated status marks
- `@patternmode/system` — sizing, composition, and weighted-distribution utilities

Keep product-specific behaviour in the app around the package. A pattern that recurs across repos belongs in Patternmode, not in a second copy.

## Local ownership

Own these in the project:

- `packages/ui` for the repo's shadcn components and shared compositions once more than one app needs them
- brand-specific token values layered over the Patternmode theme
- page-level compositions, domain compound components, and thin wrappers around shared primitives

Avoid copying Patternmode components into app code, forking primitives to change spacing/tone, or inventing a parallel token vocabulary outside standard shadcn variables.

## Baseline UI stack

- Next.js App Router, React, Tailwind CSS v4
- Base UI primitives (`@base-ui/react`); Radix is a deliberate opt-out via `npx shadcn init -b radix` using unified `radix-ui` (never split `@radix-ui/*`)
- Patternmode theme, `motion` (`motion/react`), `@howells/motion`, `lucide-react`

For task-by-task library choices, see [Library picks by task](./default-dependencies.md#library-picks-by-task).

## Overlays

- simple drawer or mobile bottom sheet → the repo's `vaul`-backed drawer
- stacked sheets, panel drills, or multi-layer modal flows → `@patternmode/stacksheet` (do not stretch a `vaul` drawer into a stack)
- thumbnail-to-expanded media → `@patternmode/aperto`

## Perceived speed & intent-based preloading

For browse/filter/detail apps where instant transitions matter:

- **Code-split heavy client overlays** (`next/dynamic` or `React.lazy`) — sheets, modals, editors, and DnD widgets most visitors never open should not sit in the cold entry bundle.
- **Warm on intent, not on viewport flood:** trigger chunk `import()` and `queryClient.prefetchQuery` after a short hover/focus dwell (~65 ms, canceled immediately on leave/blur/unmount) and fire immediately on primary `pointerdown` (~80–150 ms head start before click release). Skip speculative hover warming when `navigator.connection.saveData` or `2g`/`slow-2g` is set.
- **Next.js 16 `partialPrefetching`:** `<Link prefetch="auto">` warms only the shared App Shell. For high-intent detail links, promote to `prefetch={true}` on hover/focus/press rather than putting `prefetch={true}` unconditionally across a full card grid.
- **Drag & gesture physics:** keep drag updates ref-driven with zero React renders per frame and defer React state sync on close until after the animation starts (see the `zoetrope` skill).

## Storybook

Storybook is for complex shared UI packages that genuinely need isolated review (`materia-ui`, `openground`). Most repos do not need it; Patternmode's own catalogue site is its visual contract.

## Migrate an existing project

1. Install the Patternmode theme and layer local token overrides on top of it.
2. Replace local motion constants with `@howells/motion`.
3. Swap local copies of a Patternmode pattern for the package.
4. Keep page-level product code local.
