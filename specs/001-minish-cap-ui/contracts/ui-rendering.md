# Internal Contracts — UI & Rendering

**Date**: 2026-06-28

This project is a self-contained browser game with **no external API surface** — there are no HTTP endpoints, no public library exports, and no inter-service communication. Per the plan template, the relevant contracts are the **internal** ones that bind Phase 2 asset production to the rendering code, so an asset author and the `overworld.ts` / `hud.ts` implementer stay in sync.

---

## C1. ArtAsset acquisition contract (FR-008)

Every bundled art file MUST ship with:
- A **license** ∈ {`CC0`, `CC-BY`} (no CC-BY-SA, no CC-BY-NC, no proprietary/Minish Cap assets).
- An **attribution row** in `public/assets/LICENSE-ASSETS.txt`: `file | author | source URL | license`.
- A PNG with a **transparent background** (not magenta-keyed), at **1× source scale** (16×16 logical); 2×/3× optional.

**Gate**: a file missing attribution or carrying a disallowed license fails review and must not be committed.

## C2. Sprite-sheet layout contract (characters)

`hero_walk.png` and `npc_townsfolk_sheet.png` follow a fixed convention:
- Frame size: **16×16 px** logical.
- Hero sheet: **4 columns (frames) × 4 rows (directions)**, row order = **down, left, up, right**; total 64×64. Frames per direction: 1 idle + 3 walk (alternate 2↔4 while moving).
- NPC sheet: per variation, 3 frames × 2 directions (left, right); ≥ 8 variations.
- Draw contract: `ctx.imageSmoothingEnabled = false`; integer source coordinates only.

## C3. Tile grid contract (FR-003)

- Grid: **240×160 base = 15 columns × 10 rows** of 16×16 tiles.
- Tiles MUST carry **2–3 shade variation** (no flat fills); path edges MUST blend softly into grass (no hard `fillRect` seams) — both are FR-003 acceptance criteria (research §7).
- Per-level palette swap applies a **warm-band tint only** (yellow-green → emerald → autumn; never blue/purple/pink) — research §5.

## C4. Foliage silhouette contract (FR-004)

Trees and bushes MUST render as **round puffy-cloud canopies** with:
- Top-left highlight, bottom-right shadow (3D shading).
- Thick **brown trunk** (trees).
- Height **taller than the player**.
- Ground shadow (semi-transparent black ~30%).

A blocky or conical canopy fails FR-004 (research §6).

## C5. HUD chrome contract (FR-001 — locked Q1)

- The HUD MUST render as **floating iconographic badges directly on the scene**, positioned in the top corners.
- **No ornate backing plates** (the `.chip` blue/gold plates are retired).
- Stats mapped to **form, not faked content**: level → district glyph; time → ⏱+digits; score → ★+digits; alienation → slim meter (purple gradient retained as game identity).
- Thin 1 px dark outline + subtle drop shadow only; circular light-beveled badge form.

## C6. Dialogue chrome contract (FR-001 / AC-2)

- `.textbox` = single blue frame + thin gold inner line + parchment interior.
- **Drop** the 4 gold corner rivets and the 7-layer box-shadow stack (right-sized — research §8).
- A framed border is retained (Zelda dialogue signature; FR-001 / AC-2 require it).

## C7. Palette contract (single source of truth)

The warm Minish Cap palette lives in CSS custom properties (`src/styles.css`: `--mc-grass-*`, `--mc-earth-*`, `--mc-royal-*`, `--mc-gold-*`, `--mc-parch-*`). Canvas `LEVEL_PALETTES` (`overworld.ts`) MUST be re-sourced from the same warm family so the DOM and canvas no longer disagree (gap-analysis B2). Asset authors reference `ASSET_MANIFEST.md` §general, which cites the same hues.

## C8. Non-regression contract (FR-006)

The visual overhaul MUST NOT alter: the state machine, the Confiável/Denunciar decision flow, scoring, the alienation system, or the per-challenge `public/challenges/` content. The DOM feed/feedback path (`feed.ts` / `feedback.ts`) continues to render challenge images via natural `<img>` with their native `imageSize` and `attention-points` — Phase 2 touches **only the canvas**, never the challenge images (ASSET_MANIFEST §reconciliação).
