# Quickstart — Minish Cap Visual Overhaul

**Date**: 2026-06-28

How to run, build, and gate work on this feature. Mirrors the repo's `AGENTS.md` commands.

## Prerequisites

- Node.js 18+
- A modern desktop browser

## Install

```bash
npm install
```

## Run (development)

```bash
npm run dev      # dev server at http://localhost:5173 (auto-opens browser)
```

> ⚠️ **Never open `index.html` via `file://`.** `src/content.ts` loads challenges via `fetch()`, which browsers block on the `file:` protocol. Always use `npm run dev` or `npm run preview`.

## Quality gates (run before committing)

```bash
npm run typecheck   # tsc --noEmit            (strict; noUnusedLocals/Parameters; noImplicitReturns)
npm run check       # biome check             (lint + format, read-only)
npm run check:fix   # biome check --write     (apply safe lint + format fixes)
npm run build       # tsc --noEmit && vite build -> /dist   (typecheck + bundle)
npm run preview     # serve the /dist production build
```

`tsconfig.json` is `strict` and `noEmit` — `tsc` never emits `.js`, so do not leave dead `.js` files in `src/`.

## Visual review workflow

The orchestrator and designer agents **cannot read image files**. Visual validation against `references/zelda-reference-{1..4}.png` is performed by the **@observer** lane, with final confirmation by the user:

1. Implement a visual change (CSS/canvas).
2. Run `npm run dev` and inspect in the browser.
3. For reference-fidelity checks (FR-010), delegate an **@observer** comparison against `references/`.
4. User confirms acceptance.

## Asset pipeline (Phase 2)

1. Acquire art under **CC0 or CC-BY** only (see `research.md` §11 for the primary candidate + fallbacks).
2. Verify each file: license, 16×16 compatibility, warm palette band, puffy foliage, green cap + ~50% chibi.
3. Place under `public/assets/` and record attribution in `public/assets/LICENSE-ASSETS.txt`.
4. Load via the new `src/assets.ts` loader; consume in `src/ui/overworld.ts` / `src/ui/hud.ts`.

## Feature artifacts

- Spec: `specs/001-minish-cap-ui/spec.md`
- Plan: `specs/001-minish-cap-ui/plan.md`
- Research (locked decisions): `specs/001-minish-cap-ui/research.md`
- Data model: `specs/001-minish-cap-ui/data-model.md`
- Contracts: `specs/001-minish-cap-ui/contracts/ui-rendering.md`
- Gap analysis + clarify questions: `specs/001-minish-cap-ui/gap-analysis.md`
