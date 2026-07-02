# Phase 1 Data Model — Minish Cap Visual Overhaul

**Date**: 2026-06-28

The feature is visual/UI-only and introduces **no persistent storage or runtime schema changes** to the game's content system (`public/challenges/`). The "data model" here is the **art-asset and rendering model** that Phase 2 introduces: the in-memory representation of sprite sheets, tiles, walk cycles, and speech states consumed by `overworld.ts` and `hud.ts`.

---

## Entities

### ArtAsset
A single bundled art file (sprite sheet or tileset) loaded at startup.
- **Fields**:
  - `id: string` — logical key (e.g. `"hero_walk"`, `"tileset_ground"`)
  - `url: string` — path under `public/assets/`
  - `license: "CC0" | "CC-BY"` — must satisfy FR-008
  - `attribution: string` — author + source URL, recorded in `LICENSE-ASSETS.txt`
  - `frameWidth: number` / `frameHeight: number` — logical px (16 for characters/tiles)
  - `sheetImage: HTMLImageElement` — decoded source (cached after load)
- **Validation**: `license` ∈ {CC0, CC-BY}; dimensions divide evenly by frame size; `imageSmoothingEnabled = false` at draw time (FR-009).
- **Relationships**: a `HeroSprite` / `NpcSprite` / `Tileset` / `PropSheet` references one `ArtAsset`.

### WalkCycle
The directional animation frames for a character (hero or NPC).
- **Fields**:
  - `artAssetId: string` — backing `ArtAsset`
  - `directions: Record<Direction, Frame[]>` — `Direction = "down" | "left" | "up" | "right"`
  - `idleFrame: Record<Direction, Frame>` — standing frame per direction (frame 1 reuse)
  - `interactFrame?: Frame` — "speaking" frame (hero, down only)
- **Validation**: exactly 4 walk frames per direction (FR-002); alternation pattern 2↔4 while moving, settle to idle on stop (no flicker — SC-003).
- **State transitions**: idle → walk (on movement input) → idle (on movement cease); the existing main loop already drives this timing.
- **Row-order convention**: down, left, up, right (GBA/RPG Maker — ASSET_MANIFEST §1).

### Tile
A reusable 16×16 ground/prop texture unit composing the overworld.
- **Fields**:
  - `artAssetId: string` — backing tileset `ArtAsset`
  - `tileX: number` / `tileY: number` — cell index in the sheet
  - `kind: "grass" | "grass-tuft" | "path" | "path-edge" | "scatter"` — semantic role
- **Validation**: 16×16 cells; grass tiles carry 2–3 shade variation (FR-003 acceptance — research §7); path edges blend softly (no hard seams).
- **Relationships**: the 15×10 overworld grid (240×160) is a `Tile[][]`; per-level palette swap applies a warm-band tint (research §5).

### PropInstance
A placed decorative prop (tree, bush, rock, fence, flower) on the overworld.
- **Fields**:
  - `artAssetId: string` — backing `props_nature` `ArtAsset`
  - `type: "tree" | "bush" | "rock" | "fence" | "flower"`
  - `gridX: number` / `gridY: number` — placement on the grid
  - `tallerThanPlayer: boolean` — trees `true` (research §6)
- **Validation**: tree/bush canopies are **round puffy-cloud silhouettes with 3D highlight/shadow + thick brown trunk** (FR-004 acceptance — research §6).

### SpeechStateIndicator
A visual balloon over an NPC reflecting interaction state (reskins the existing `drawSpeechIcon`).
- **Fields**:
  - `artAssetId: string` — backing `speech_icons` `ArtAsset`
  - `state: "arguing" | "resolved"` — maps to the existing `!?` / `✓`
- **Validation**: 12×10 px; white balloon, blue border; green `✓` when resolved, red `!?` when arguing (FR-005; semantics preserved from the current implementation).

### HudBadge *(new — minimal floating)*
A floating iconographic HUD widget (replaces the ornate `.chip` plates).
- **Fields**:
  - `stat: "level" | "time" | "score" | "alienation"` — the game's real metrics
  - `form: "circular-icon" | "slim-meter"` — light-beveled badge or meter
  - `anchor: "top-left" | "top-right" | …` — floating position on the scene
- **Validation**: no backing plate (FR-001 — locked Q1); does NOT fake hearts/rupees (research §2); thin 1 px dark outline + subtle drop shadow only.

---

## State scope note

All entities above are **in-memory rendering constructs**, loaded by the new `src/assets.ts` loader and consumed by `src/ui/overworld.ts` and `src/ui/hud.ts`. They introduce **no fields** to the persisted `public/challenges/` content (per FR-006 visual-only). The existing `GameState` (level, score, timer, alienation) feeds `HudBadge` values unchanged.
