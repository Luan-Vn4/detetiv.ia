# Phase 0 Research — Minish Cap Visual Overhaul

**Date**: 2026-06-28
**Purpose**: Resolve every spec-level design unknown (the gap-analysis clarify questions CQ1–CQ10) into locked decisions before Phase 2 asset production begins, so no expensive sprite/tileset rework occurs.

**Source of truth**: `references/zelda-reference-{1..4}.png`, analyzed by **@observer** (the orchestrator/designer cannot read images). Findings recorded in `specs/001-minish-cap-ui/gap-analysis.md`. CQ1 (HUD) and the hero identity (CQ2) were directed by the user; CQ3–CQ10 are resolved below by **adopting the gap-analysis recommended option as the documented default**, each reversible by a user override before the corresponding asset is produced.

---

## 1. HUD chrome weight (CQ1) — LOCKED by user

- **Decision**: Minimal **floating** icon badges rendered directly on the scene, with **no ornate backing plates**.
- **Rationale**: User answered "A" (2026-06-28). The observer's single most emphatic finding; references show hearts/action-buttons/rupees floating with minimal chrome. Cheapest high-impact change (CSS/DOM only). Integrated into FR-001.
- **Alternatives rejected**: Keep the current ornate royal-blue/gold `.chip` plates spanning the top — directly contradicts the references and fails FR-010 review.

## 2. HUD content mapping (CQ6)

- **Decision**: Map the game's real stats onto iconographic badges adopting the references' **form**, not faking their **content**. Level → district glyph; time → clock (⏱) + digits; score → star (★) + digits; alienation → slim meter (keep the purple gradient — game identity). No invented hearts/rupees.
- **Rationale**: The game has level/time/score/alienation, not health/rupees/magic. Inventing hearts/rupees would be confusing and dishonest to the mechanics. The floating circular light-beveled badge form matches the observer's "circular light-beveled frames."
- **Alternatives rejected**: (a) Fake hearts/rupees — rejected (misrepresents mechanics). (b) Keep text-only chips — rejected (fails the floating-iconographic form).

## 3. Hero identity + design (CQ2, reframed by user) — 🔴 CRITICAL rework gate

- **Decision**: The hero is an **original detective heroine** in the Minish Cap chibi art style — **not a replica of Link**. This supersedes both the old "red cap" assumption and the earlier green-cap recommendation. The Minish Cap references benchmark the **world and UI style** (palette, foliage, tiles, chibi proportions, trailing-silhouette motion); the heroine is an original character designed to fit that style and the "Detetiv.ia" detective theme. FR-010 applies to overall *style* fidelity, not to making the hero look like Link.
- **Design brief** (art-direction judgment, per user delegation):
  - **Proportion**: extreme chibi, head ≈ 50% of height, big expressive eyes, short limbs, 1 px dark outline (`#2a1a0a`).
  - **Headwear**: tan/khaki **detective fedora** with a thin darker band (reads as "detective" at 16×16; avoids the deerstalker's male coding).
  - **Hair**: warm **auburn/ginger bob** peeking under the brim (signals the heroine without face detail at this scale).
  - **Outfit**: tan/khaki **trench coat / capelet** in the `--mc-earth-*` warm family, with a **trailing scarf or coat-tail** that flows when walking — the Minish-Cap trailing-silhouette motif reinterpreted as a detective accessory.
  - **Signature prop**: a **magnifying glass** — carried at rest, raised on the "interact"/speak frame (maps to the existing `interactFrame`); the most recognizable detective symbol, legible at 16 px.
  - **Accents**: royal-blue (`--mc-royal-*`) or gold (`--mc-gold-*`) trims.
  - **Color discipline**: **no red on the heroine** — red stays reserved for alienation/alert/Denunciar semantics, preserving the game's signal-color partitioning.
- **Rationale**: A detective heroine ties the avatar directly to the "Detetiv.ia" (detective + AI) theme and is more original/ownable than a Link clone. It dissolves the red-vs-green cap tension entirely (she wears a tan hat). Resolving identity before `hero_walk.png` production is still mandatory — it remains the most expensive asset to redraw.
- **Alternatives rejected**: (a) Replica Link with a green cap — rejected by user (an original character is preferred). (b) Keep the current red-cap humanoid — generic, theme-disconnected, and conflicts with red's alert semantics.
- **Action**: `ASSET_MANIFEST.md` §1 rewritten for the detective heroine; `spec.md` Assumption + Clarifications updated. Both applied.

## 4. Hero/NPC chibi ratio (CQ7)

- **Decision**: Adopt **~50% head (extreme chibi, ≈1:1 head:body)** uniformly for hero and all NPCs.
- **Rationale**: Observer ground truth is "extreme chibi ≈1:1". The manifest's current "~40%" reads as a generic RPG sprite; ~50% is what reads as Minish Cap.
- **Alternatives rejected**: ~40% (current manifest) — not extreme enough.
- **Action**: Update `ASSET_MANIFEST.md` "40%" → "~50%".

## 5. Per-level palette band (CQ3) — 🟠 HIGH rework gate

- **Decision**: Replace the pastel per-level hues with a **warm band only**: yellow-green → emerald → golden-green/autumn. **Never blue/purple/pink.** Keep per-level variation (the "new neighborhood" mechanic) but express it via value/saturation shifts within the warm family, sourced from `--mc-grass-*`.
- **Rationale**: Current `LEVEL_PALETTES` (`#bcd6e0` blue-teal, `#cbb8d8` purple, `#e0b6b6` pink) diverge hard from the warm saturated target and internally disagree with ASSET_MANIFEST's warm palette. Blue/purple/pink levels will never read as Minish Cap.
- **Alternatives rejected**: Keep pastels — contradicts references + manifest.
- **Action**: Repull all 6 `LEVEL_PALETTES` from the warm family; reconcile ASSET_MANIFEST §general with observer hues.

## 6. Foliage canopy shape (CQ4) — 🟠 HIGH rework gate

- **Decision**: Enforce **round puffy-cloud canopy + top-left highlight / bottom-right shadow (3D shading) + thick brown trunk, taller than the player** as a hard acceptance criterion for trees/bushes (FR-004).
- **Rationale**: Shape is the foliage signature the observer named explicitly. The manifest currently constrains only color; a blocky/conical tree would pass today but never read as Minish Cap.
- **Alternatives rejected**: Color-only constraint — insufficient.
- **Action**: Add the silhouette + 3D-shading rule to ASSET_MANIFEST §4 and to FR-004 acceptance text.

## 7. Path edges + tile texture (CQ10)

- **Decision**: Make **soft-blended path edges** (no hard `fillRect` seams) and **2–3 shade per-tile texture** explicit FR-003 acceptance criteria.
- **Rationale**: "Seamlessly tiled" (FR-003) ≠ "textured"; flat tiles with hard seams currently pass. The observer shows soft-blended paths and per-tile shading.
- **Action**: Add both as explicit FR-003 acceptance bullets.

## 8. Dialogue box weight (CQ5)

- **Decision**: **Right-size, do not remove.** Trim `.textbox` to a single blue frame + thin gold inner line + parchment interior; drop the 4 gold corner rivets and the 7-layer box-shadow stack.
- **Rationale**: Zelda dialogue boxes ARE a series signature and FR-001/AC-2 require a framed border — removing the frame would feel wrong. But the current textbox is the heaviest chrome in the UI and the 4 references are overworld-only (dialogue framing is **unvalidated**, not contradicted). Medium priority; cheap (CSS only).
- **Alternatives rejected**: (a) Keep fully ornate — over-specced vs an unvalidated surface. (b) Remove frame entirely — violates FR-001/AC-2.

## 9. Typography (CQ8)

- **Decision**: **Split usage.** Keep `Press Start 2P` only for major display (title card, verdicts); switch body/dialogue/HUD to a compact ~4–5px GBA-style face (verify CC0/CC-BY — candidates in the `Pixelify` / `Silkscreen` / `DotGothic16` family).
- **Rationale**: Press Start 2P reads "NES arcade"; the target is "GBA storybook" compact type. Cheap to change (fonts are `@import`ed in `index.html`).
- **Alternatives rejected**: (a) Keep Press Start 2P everywhere — wrong-era feel. (b) Replace everywhere — loses display impact.
- **Action**: Confirm a CC0/CC-BY compact font during asset acquisition.

## 10. Stage border (CQ9)

- **Decision**: Simplify the `.stage` ring to a **thin dark bezel**; drop the heavy blue+gold box-shadow ring so the scene reads edge-to-edge.
- **Rationale**: References show the scene filling the screen edge-to-edge; the ornate cartridge border is an embellishment not present in source. Low impact (letterbox only).
- **Alternatives rejected**: Keep ornate ring — not in references.

## 11. Asset pack selection (sourcing strategy)

- **Decision**: Source a **single cohesive primary pack** with Minish Cap styling; fall back to CC0 alternates pack-by-pack. Primary candidate (from @librarian catalog): **"Fields of Adventure" by Tofu** (itch.io, **CC-BY 4.0**, 16×16, described as Minish Cap vibe) for tiles/props/characters; supplemented by **Kenney "Fantasy UI Borders"** (CC0, 9-slice) for optional UI frames; **Top Down Adventure Assets** (CC0) and **Overworld Autotiles** (CC0) as fallbacks.
- **Rationale**: A single primary pack maximizes visual unity (spec Assumption). CC-BY is acceptable (attribution required); CC-BY-SA/NC avoided. All selections must be re-verified at download time (license + contents + 16×16 compatibility + palette band + chibi ratio).
- **Alternatives rejected**: LPC / Liberated Pixel Cup — predominantly CC-BY-SA (share-alike), avoided per FR-008 guidance.
- **Action**: Actual download, license verification, and `LICENSE-ASSETS.txt` attribution are **task-phase activities** (not plan-phase). Verification must confirm the warm palette band (§5), puffy foliage (§6), green cap (§3), and ~50% chibi (§4) before a pack is committed.

## 12. Tile/grid alignment with spawn layout

- **Decision**: Adopt **16×16 logical tiles** on the 240×160 base (15×10 grid). Hero/NPC sprites 16×16. Assets must fit the **pre-defined NPC spawn positions** (up to 8 pairs/level) — assets adapt to the layout, not the reverse (spec Edge Cases).
- **Rationale**: Matches `config.ts` base dimensions and the existing `overworld.ts` coordinate system. Fixed sprites do not conflict with the per-challenge DOM feed (ASSET_MANifest §reconciliação).
- **Alternatives rejected**: Rescaling the spawn layout — violates the edge-case constraint.

---

## Summary of follow-up spec/manifest edits (before Phase 2 production)

| Artifact | Edit | Triggered by |
|----------|------|--------------|
| `spec.md` Assumptions + Clarifications | "red cap" → **detective heroine** (applied) | §3 (CQ2) |
| `spec.md` FR-003 | add soft-path + textured-tile acceptance bullets | §7 (CQ10) |
| `spec.md` FR-004 | add puffy-canopy + 3D-shading acceptance text | §6 (CQ4) |
| `ASSET_MANIFEST.md` §1 | rewrite hero notes → **detective heroine** (applied) | §3 (CQ2) |
| `ASSET_MANIFEST.md` §general | "~40%" → "~50%" chibi; cite observer warm hues | §4, §5 |
| `ASSET_MANIFEST.md` §4 | add puffy-cloud silhouette + 3D shading rule | §6 (CQ4) |

These edits keep the spec/manifest as the single unambiguous target for Phase 2. They are lightweight text edits that do not change scope or contracts.
