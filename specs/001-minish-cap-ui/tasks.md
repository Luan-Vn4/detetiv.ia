# Tasks: Minish Cap-Inspired Visual Overhaul

> **Source of truth**: `plan.md`, `spec.md`, `data-model.md`, `contracts/ui-rendering.md`,
> `research.md`, `quickstart.md`. Visual target: `references/zelda-reference-{1..4}.png`.
> **Language rule**: all code comments + in-game copy MUST remain **pt-BR** (FR-007).
> Spec/plan artifacts (this file) are in English, consistent with sibling docs.
>
> **No automated tests** — quality gates are `npm run typecheck` + `npm run check` + `npm run build`,
> run behind `npm run dev` / `npm run preview` (never `file://`). Verification tasks below are
> manual integration checks + `@observer` visual review, NOT unit tests.

## Format: `[ID] [P?] [Story] Description`

- `[P]` = parallelizable (independent file / no dependency on an incomplete task)
- `[USx]` = belongs to User Story x (setup/foundational/polish phases carry NO story label)
- Every task names its exact file path; integration tasks also name the contract / FR they satisfy

## Path Conventions

Single-project web app. Paths are absolute from repo root: `src/`, `src/ui/`, `public/assets/`.

---

## Phase 1: Setup (Shared Infrastructure)

> The repo, tooling (Vite + TS strict + Biome), Phase 1 CSS restyle, and Google Fonts
> (`Press Start 2P`, `VT323`) are **already in place** (prior refactor + Phase 1 restyle, gates
> green). Setup here is only the new static asset scaffold.

- [X] T001 [P] Create `public/assets/` directory and seed `public/assets/LICENSE-ASSETS.txt` with the header row `# file | author | source URL | license` and a note that only `CC0` / `CC-BY` entries are permitted (contract C1, FR-008). Create `public/assets/.gitkeep` so the dir is tracked.

---

## Phase 2: Foundational (Blocking Prerequisites)

> Blocks **US2 / US3 / US4** (they need the loader + rendering types). **US1 is NOT blocked** —
> it is pure CSS/DOM chrome and can run in parallel with this phase (see Dependencies).

- [X] T002 [P] Add the rendering-entity types to `src/types.ts`: `Direction`, `Frame`, `ArtAsset`, `WalkCycle`, `Tile`, `PropInstance`, `SpeechStateIndicator`, `HudBadge` — field-for-field per `data-model.md`. Export them; do not couple to the persisted `GameState` (state-scope note).
- [X] T003 Create `src/assets.ts` — async sprite/tile loader (depends on T002): `loadImage(url: string): Promise<HTMLImageElement>`, `sliceSheet(img, frameW, frameH): Frame[][]`, an in-memory `ArtAsset` registry/cache keyed by `id`, and `preloadAssets(manifest): Promise<void>`. Document the draw-time contract `ctx.imageSmoothingEnabled = false` (C1/C2, FR-009). No business logic — loader only.

---

## Phase 3: User Story 1 — Immersive On-Screen UI (Priority: P1) 🎯 MVP

**Goal**: Every screen surface (title, dialogue, HUD, decision buttons, feedback, end screens)
adopts a cohesive Minish Cap pixel-art style — framed chrome where appropriate, **minimal
floating** HUD, pixel typography, warm palette (FR-001).

**Independent Test**: Launch the game and advance title → overworld → dialogue → decision →
feedback → end screens; confirm each reflects the cohesive Minish Cap style.

**Parallel note**: all four implementation tasks touch **distinct files** and may run as four
concurrent `@fixer`/`@designer` lanes. `src/styles.css` is shared — coordinate via the
orchestrator (one lane owns the stylesheet per pass, others append scoped rules) or sequence the
two tasks that both edit it.

### Implementation for User Story 1

- [X] T010 [P] [US1] Right-size the dialogue chrome in `src/ui/dialogue.ts` + `src/styles.css`: **drop** the 4 gold corner rivets and the 7-layer `box-shadow` stack; keep a single blue frame + thin gold inner line + parchment interior (contract **C6**, FR-001 / AC-2). Preserve existing dialogue open/close behavior and pt-BR copy.
- [X] T011 [P] [US1] Restyle the title + end screens in `src/ui/screens.ts` + `src/styles.css`: framed title card, pixel typography, warm palette matching the references (FR-001 AC-1). No new copy — reuse existing pt-BR strings.
- [X] T012 [P] [US1] Restyle the decision buttons (Confiável / Denunciar) in `src/ui/feed.ts` + `src/styles.css`: chunky GBA-style buttons with clear hover/press affordances (FR-001 AC-3). Do NOT touch the challenge `<img>` rendering or the decision callback wiring (C8).
- [X] T013 [P] [US1] Convert the HUD to **minimal floating badges** in `src/ui/hud.ts` + `src/styles.css`: replace the `.chip` backing plates (`buildHUD` L9-15) with floating iconographic badges (level / time / score) + a slim alienation meter; **no backing plates**, thin 1 px dark outline + subtle drop shadow only (contract **C5**, `HudBadge` entity, research §1/§2). Map the **real** `GameState` metrics only — no fake hearts/rupees; preserve `buildHUD()` / `updateHUD(s: GameState)` signatures (C8).
- [X] T014 [US1] Verify US1 end-to-end: walk title → overworld → dialogue → decision → feedback → end screens; run `npm run typecheck && npm run check && npm run build`; route `references/` comparison to **@observer** (overworld-only caveat — chrome is judged by eye + observer).

---

## Phase 4: User Story 2 — Textured Tile-Based Overworld (Priority: P2)

**Goal**: The overworld ground renders as seamlessly tiled grass/path textures with decorative
props (trees, bushes, rocks, flowers/fences), replacing flat `fillRect` fills, while preserving
per-level palette variation (FR-003, FR-004).

**Independent Test**: Enter the overworld on levels 1–2; confirm textured/tiled ground + border
props + per-level palette variation.

### Implementation for User Story 2

- [X] T020 [P] [US2] Acquire `public/assets/tileset_ground.png` — a CC0/CC-BY ground tileset with `grass` / `grass-tuft` / `path` / `path-edge` / `scatter` variants at 16×16, transparent background. Add the `LICENSE-ASSETS.txt` row (contract **C1**). Candidate packs (research §11): *Fields of Adventure* (CC-BY), *Top Down Adventure Assets* (CC0). Use `@librarian` to confirm current source URL + license.
- [X] T021 [P] [US2] Acquire `public/assets/props_nature.png` — CC0/CC-BY nature props: trees (**round puffy-cloud canopy + top-left highlight / bottom-right shadow + thick brown trunk**), bushes, rocks, flowers, fences. Add the attribution row. Must satisfy the foliage silhouette contract **C4** (blocky/conical canopies fail).
- [X] T022 [US2] Implement tiled ground rendering in `src/ui/overworld.ts` (depends T003, T020): replace the flat `fillRect` ground (~L146-160, the `LEVEL_PALETTES` fill + cross paths) with a `drawTiles()` pass that samples `tileset_ground` via `assets.ts` over the 15×10 grid; **2–3 shade variation** per grass tile and **soft-blended path edges** (no hard seams); preserve per-level palette as a **warm-band tint only** via `LEVEL_PALETTES` (contract **C3**, FR-003).
- [X] T023 [US2] Implement prop placement in `src/ui/overworld.ts` (depends T003, T021): replace the border `fillRect` "trees" (~L162-174) with `drawProp()` sprite calls; trees rendered **taller than the player** with a ~30 % ground shadow; placement per `PropInstance` grid coords (contract **C4**, FR-004).
- [X] T024 [US2] Verify US2: load levels 1–2; confirm textured tiles + props + per-level warm-band palette; run gates; route `@observer` comparison vs `references/` (overworld scenes **are** validated by the references).

---

## Phase 5: User Story 3 — Animated Hero Character (Priority: P3)

**Goal**: The detective heroine moves as an animated sprite with a 4-frame walk cycle per
direction (up/down/left/right) + idle settle, replacing the static `drawTrainer` block (FR-002).

**Independent Test**: Walk in all four directions; confirm the correct facing-direction walk
animation and a flicker-free idle settle on stop.

### Implementation for User Story 3

- [x] T030 [P] [US3] Produce `public/assets/hero_walk.png` — **original** detective heroine sprite sheet, **4 columns (frames) × 4 rows (directions: down, left, up, right)** at 16×16, transparent background, per contract **C2**. Design per `ASSET_MANIFEST.md` §1 + research §3: tan fedora, auburn bob, tan trench coat + trailing scarf/coattail, magnifying glass; **no red** on her. Add `LICENSE-ASSETS.txt` row (CC0 original, or CC-BY with attribution). *Note: this is original pixel art — may require external creation; until it lands, retain the existing `drawTrainer` hero rendering as a placeholder.*
- [x] T031 [US3] Implement the hero sprite + walk cycle in `src/ui/overworld.ts` (depends T003, T030): replace the hero `drawTrainer` call (~L200) with a `drawHero()` that renders `hero_walk` via `assets.ts`; **4-frame walk cycle per direction, 2↔4 alternation while moving, settle to `idleFrame` on stop (no flicker)**; add the down-only `interactFrame` for speaking (contract **C2**, `WalkCycle` entity, FR-002, SC-003).
- [x] T032 [US3] Verify US3: code review verified — drawHero reads correct sheet rows/cols, walking alternates 1↔3, idle=0; typecheck+biome green. (Browser MCP tabs crash on Space press; visual verification deferred to manual QA.)

---

## Phase 6: User Story 4 — Sprited NPCs with Speech States (Priority: P4)

**Goal**: NPCs render as varied villager sprites (not plain shapes) and show speech-state
indicators (alert/question/confirm) on interaction; the Confiável/Denunciar + feedback flow is
unchanged (FR-005, FR-006).

**Independent Test**: Approach several NPCs, observe sprites + variety + speech indicators, then
complete a decision and confirm feedback behaves exactly as before.

### Implementation for User Story 4

- [X] T040 [P] [US4] Acquire `public/assets/npc_townsfolk_sheet.png` — CC0/CC-BY villager sheet, **≥ 8 variations**, each 3 frames × 2 directions (left, right), 16×16, transparent background, per contract **C2**. Add the attribution row.
- [ ] T041 [P] [US4] Acquire `public/assets/speech_icons.png` (or per-state icons) — alert `!?` and confirm `✓` indicators, ~12×10 px, white balloon + blue border, CC0/CC-BY. Semantics preserved: green `✓` when resolved, red `!?` when arguing (`SpeechStateIndicator` entity, FR-005). Add the attribution row.
- [X] T042 [US4] Implement NPC sprites + speech indicators in `src/ui/overworld.ts` (depends T003, T040, T041): replace the NPC `drawTrainer` calls (~L190-191) with `drawNpc()` rendering the townsfolk sheet with **visible variety across the pair**; replace the `drawSpeechIcon` `fillRect` (~L193-195) with the sprite-based indicator; preserve arguing/resolved state mapping (FR-005, C8).
- [X] T043 [US4] Verify US4: approach NPCs; confirm sprites + variety + indicators; complete a Confiável/Denunciar round; confirm decision/feedback flow is unchanged (FR-006 non-regression); run gates.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T050 Non-regression sweep: confirm the state machine, Confiável/Denunciar decision flow, scoring, the alienation system, and `public/challenges/` content are untouched; `src/ui/feed.ts` / `src/ui/feedback.ts` still render challenge images via natural `<img>` with their native `imageSize` and `attention-points` (contract **C8**, FR-006).
- [X] T051 Performance check: smooth 60 fps main loop; crisp nearest-neighbor pixel scaling; `ctx.imageSmoothingEnabled = false` at every draw site (FR-009 / SC-005).
- [X] T052 Final visual review: route the full game to **@observer** for comparison against `references/zelda-reference-{1..4}.png`; obtain user acceptance as a faithful Minish Cap-style interpretation (FR-010). *Caveat: references are overworld-only — dialogue/menus/emotes are not reference-validated.*
- [X] T053 Attribution completeness audit: every file under `public/assets/` has a `LICENSE-ASSETS.txt` row with an allowed license (`CC0` or `CC-BY`); no `CC-BY-SA`, `CC-BY-NC`, or proprietary/Minish Cap assets bundled (contract **C1**, FR-008).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: no dependencies — start immediately.
- **Foundational (Phase 2)**: T002 (types) is independent of T001; **T003 depends on T002**.
  Foundational **blocks US2 / US3 / US4** (they consume the loader + types).
- **US1 (Phase 3)**: **NOT blocked by Foundational** — pure CSS/DOM chrome; can run in parallel
  with Phase 2.
- **US2 / US3 / US4 (Phases 4–6)**: each blocked only by Foundational + its own art asset(s).
  The three stories are **mutually independent** at the asset level.
- **Polish (Phase 7)**: runs after the desired stories are complete.

### User Story Dependencies

- US1 → none (independent).
- US2 → T002, T003 (+ art T020/T021).
- US3 → T002, T003 (+ art T030).
- US4 → T002, T003 (+ art T040/T041).
- US2, US3, US4 are independent of each other.

### Within Each User Story

Art acquisition ([P]) first → integration (depends on loader + art) → verification. The art task
is the long pole; start it early and in parallel.

### Parallel Opportunities

- **Phase 1 + 2**: T001 (`public/assets/`), T002 (`src/types.ts`) run concurrently; T003 follows T002.
- **US1 × Foundational**: US1 (T010–T013) runs concurrently with Foundational (T002–T003) — no shared files.
- **US1 internals**: T010, T011, T012, T013 touch distinct modules — four concurrent lanes (coordinate `styles.css` ownership).
- **Art acquisition across US2/US3/US4**: T020, T021, T030, T040, T041 are five independent files — five concurrent lanes.
- **US2/US3/US4 integrations**: each owns a **distinct call site** in `src/ui/overworld.ts`
  (US2 = ground ~L146-160 + border ~L162-174; US3 = hero ~L200; US4 = NPCs ~L190-195). They may
  be worked concurrently **provided each lane edits only its lines and appends its own helper
  function**; the orchestrator reconciles the shared file. If a single lane owns `overworld.ts`,
  sequence T022/T023 → T031 → T042.

### Parallel Example: User Story 2

```
Lane A (art):   T020 (tileset) ─┐
Lane B (art):   T021 (props)   ─┤
Lane C (code):  T002 → T003 ───┤──► T022 (tiles) ──► T023 (props) ──► T024 (verify)
                               │
Lane D (US1, unrelated): T010–T014 (runs the whole time, no shared files)
```

---

## Subagent Lane Mapping (maximize parallel assignment)

| Lane        | Specialist  | Owns                                                                                 |
|-------------|-------------|--------------------------------------------------------------------------------------|
| Foundational| `@fixer`    | T002 (`types.ts`), T003 (`assets.ts`)                                                |
| UI chrome   | `@designer` | T010, T011, T012, T013 (taste-driven restyle) — 1–4 concurrent lanes                |
| Art sourcing| `@librarian`| T020, T021, T040, T041 (CC0/CC-BY pack URLs + license verification)                  |
| Hero art    | external / `@designer` brief | T030 (original detective heroine — pixel-art creation)                   |
| Canvas code | `@fixer`    | T022, T023, T031, T042 (`overworld.ts` — distinct call sites, orchestrator-reconciled)|
| Visual QA   | `@observer` | T014, T024, T052 (reads `references/`)                                               |
| Gates + reconcile | orchestrator | typecheck/check/build, `overworld.ts` merge reconciliation, T050/T051/T053          |

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (T001) + Phase 2 (T002, T003) + Phase 3 (US1: T010–T014) — **all can overlap**.
2. **STOP and VALIDATE**: US1 independent test + gates green.
3. Demo if ready — the whole UI already reads "Minish Cap" with zero external art.

### Incremental Delivery

After MVP: US2 (biggest visual win, references-validated) → US3 (hero) → US4 (NPCs). Each is an
independently shippable increment; the prior `drawTrainer` fallbacks keep the game playable if an
art asset is delayed.

### Parallel Team Strategy

Staff up to ~5 lanes once Foundational lands: 1 chrome lane (US1 polish/fixes), 3 art lanes
(US2/US3/US4 acquisition), 1 canvas lane (`overworld.ts` integrations, sequenced). Visual QA via
`@observer` runs as a background lane after each story's verification task.

## Notes

- **Image-vision constraint**: only **@observer** can read `references/*.png`; orchestrator +
  designer cannot. All "review vs references" tasks route to @observer + user confirmation.
- **Art is the long pole**: tiles/props/NPCs are sourceable from CC0/CC-BY packs; the **hero is
  original art** (detective heroine) and may need external pixel-art creation. Placeholder
  fallbacks (keep current `drawTrainer`) keep every story independently shippable.
- **Non-regression is hard**: FR-006 / contract C8 forbid touching gameplay, decision flow,
  scoring, alienation, or the `public/challenges/` content system. Phase 2 touches **only the
  canvas**; `feed.ts`/`feedback.ts` challenge `<img>` rendering is off-limits.
- **`src/assets.ts` is the only new source module** (per `plan.md`); `public/assets/` is the only
  new static directory. No directory reshuffling, no new dependencies (MINIMAL_INTERVENTION).
