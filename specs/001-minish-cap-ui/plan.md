# Implementation Plan: Minish Cap-Inspired Visual Overhaul

**Branch**: `001-minish-cap-ui` | **Date**: 2026-06-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-minish-cap-ui/spec.md`

## Summary

Restyle the "Detetiv.ia" browser game to evoke *The Legend of Zelda: The Minish Cap* (GBA) across two layers: (1) **DOM/UI chrome** — title, dialogue, HUD, decision buttons, feedback, end screens — restyled with framed pixel-art borders, pixel typography, and a warm palette; (2) **canvas overworld** — replace flat `fillRect` shapes with textured tilesets, puffy foliage props, an animated chibi hero, and sprited villagers. A locked clarification (**Q1**) directs the HUD to a **minimal floating** treatment (icon badges directly on the scene, no backing plates). Phase 1 (CSS/DOM restyle) is already shipped; Phase 2 (canvas sprites/tiles) is gated on free CC0/CC-BY asset acquisition. The overhaul is strictly visual — gameplay, scoring, the alienation system, and the per-challenge content system are untouched, and all copy remains Portuguese (pt-BR).

## Technical Context

**Language/Version**: TypeScript (strict mode, `noEmit`, `noUnusedLocals/Parameters`, `noImplicitReturns`). No runtime framework.

**Primary Dependencies**: Vite (dev server + build), Biome 2.5.1 (lint/format, `recommended`), Canvas 2D API + DOM (rendering), Google Fonts (`Press Start 2P`, `VT323`). No new dependencies anticipated.

**Storage**: N/A — no database. Runtime `fetch()` of `public/challenges/*.json` (existing) and bundled art under `public/assets/` (new). All static, served by Vite.

**Testing**: No automated test suite and no CI. Quality gates: `npm run typecheck` (`tsc --noEmit`), `npm run check` (Biome), `npm run build` (`tsc` + `vite build`). Visual validation is manual and must run behind `npm run dev` / `npm run preview` (never `file://` — `fetch()` is blocked). Reference review uses `references/*.png` via the **@observer** lane (orchestrator/designer cannot read images).

**Target Platform**: Modern desktop browser. Fixed 3:2 stage, 240×160 base canvas, integer-scaled via CSS with `image-rendering: pixelated` (nearest-neighbor, no blur).

**Project Type**: web-app (single-page browser game; no backend).

**Performance Goals**: Smooth 60 fps main loop; fast first paint; crisp non-blurry pixel scaling (FR-009 / SC-005).

**Constraints**: Visual/UI-only — MUST NOT change gameplay loop, Confiável/Denunciar mechanics, scoring, alienation, or content system (FR-006); all user-facing copy remains pt-BR (FR-007); art must be CC0 or CC-BY only with attribution (FR-008); fixed 3:2 stage and screen architecture reused as-is; pixel art displayed with nearest-neighbor upscaling only. Execution constraint: the orchestrator and designer agents cannot read image files, so visual review against `references/` is delegated to **@observer**, with final user confirmation.

**Scale/Scope**: 14 TypeScript source files (8 root modules + 6 UI modules); 6 designed levels (only 1–2 populated; layout supports up to 8 NPC pairs/level); 6 art asset groups (hero, NPCs, tiles, props, speech icons, optional UI frames). Touches `src/styles.css`, all `src/ui/*.ts`, and adds a new `src/assets.ts` sprite/tile loader + `public/assets/` directory.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The project constitution (`.specify/memory/constitution.md`) is an **unratified placeholder** — all principle slots contain template markers (`[PRINCIPLE_1_NAME]`, etc.) and no governance rules are defined. With no ratified principles, there are **no constitution gates to enforce or violate** at this time.

The feature-specific constraints that a constitution would normally encode are instead captured directly in the spec's Functional Requirements (FR-006 visual-only, FR-007 pt-BR, FR-008 CC0/CC-BY, FR-009 performance). **Recommendation:** ratify a constitution (covering pt-BR preservation, free-license-only assets, visual-only-change discipline, and the typecheck/biome/build quality gates) before or shortly after this feature, so future features get automated gate enforcement. This is a follow-up, not a blocker.

**Post-Phase-1 re-check:** unchanged — still no ratified constitution; no violations introduced by design.

## Project Structure

### Documentation (this feature)

```text
specs/001-minish-cap-ui/
├── plan.md              # This file
├── research.md          # Phase 0: locked design decisions (assets, hero cap, palette, foliage, dialogue, HUD)
├── data-model.md        # Phase 1: entity model (art assets, walk cycles, tiles, speech states)
├── quickstart.md        # Phase 1: how to run/build/gate the feature work
├── contracts/
│   └── ui-rendering.md  # Phase 1: internal asset/rendering/palette contracts
├── spec.md              # Feature specification (input)
├── checklists/
│   └── requirements.md  # Spec quality checklist (16/16)
├── gap-analysis.md      # Designer gap analysis + clarify questions CQ1–CQ10
└── tasks.md             # (Phase 2 output of /speckit.tasks — NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── main.ts                 # Entry + state machine + main loop
├── config.ts               # All balance/tuning constants (incl. baseWidth/baseHeight, lastLevel, pairsForLevel)
├── types.ts                # Shared types
├── state.ts                # Game state
├── content.ts              # Runtime challenge loader (fetch public/challenges/)
├── alienation.ts           # Visual distortion scaling
├── audio.ts                # Audio
├── util.ts                 # DOM helpers
├── assets.ts               # NEW (Phase 2) — sprite/tile loader: fetch PNG, slice sheets, cache
└── ui/
    ├── overworld.ts        # Canvas world: tiles, hero, NPCs, props   ← Phase 2 focus
    ├── dialogue.ts         # Dialogue box DOM
    ├── feed.ts             # Confiável/Denunciar decision surface
    ├── feedback.ts         # Verdict feedback
    ├── hud.ts              # HUD                                    ← restyle (minimal floating)
    └── screens.ts          # Title / end screens

public/
├── challenges/             # Runtime content (levels 1–2; manifest + JSON + images)
└── assets/                 # NEW (Phase 2) — bundled CC0/CC-BY art + LICENSE-ASSETS.txt

references/                 # Minish Cap reference screenshots (authoritative visual target)
index.html                  # Entry HTML; Google Font imports
```

**Structure Decision**: Single-project web-app (default Option 1), unchanged by this feature. The overhaul adds exactly **one new source module** (`src/assets.ts` — a sprite/tile loader so `overworld.ts` can consume sprite sheets) and **one new static directory** (`public/assets/` for bundled art + attribution). No backend, no new top-level packages, no directory reshuffling — consistent with MINIMAL_INTERVENTION.

## Complexity Tracking

> Fill ONLY if Constitution Check has violations that must be justified

No constitution violations (constitution unratified; no gates enforced). Nothing to justify.
