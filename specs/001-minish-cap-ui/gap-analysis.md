# Spec-Clarity Gap Analysis — Minish Cap Visual Overhaul

**Date:** 2026-06-28
**Scope:** Compare the **Phase 1 implementation** (`src/styles.css`, `src/ui/*`) + the
**current spec** (`specs/001-minish-cap-ui/spec.md`) + the **Phase 2 asset plan**
(`ASSET_MANIFEST.md`) against the **@observer visual target** (4 Minish Cap overworld
screens). This document does NOT rewrite code — it pins down spec-level decisions that
are currently ambiguous so Phase 2 asset production can proceed without rework.

**Visual ground truth (from @observer, overworld scenes only):**
Warm saturated **yellow-green** grass; tan/dirt **soft-edged** paths; **round puffy-cloud**
foliage; **extreme chibi (≈1:1)** Link hero with a **green drooping/trailing** cap; **minimal
floating** HUD (hearts / circular action buttons / rupee counter) directly on the scene;
compact ~4–5px white pixel type; bright even storybook daytime.
**Critical caveat:** all 4 references are **overworld** scenes — **dialogue boxes, menus, and
`!`/`?` emote indicators are NOT validated** by these references.

> **Update (2026-06-28):** CQ2 below (red cap vs green cap) was **superseded** — the user
> directed that the hero be an **original detective heroine**, not a Link replica. The
> resolved design brief lives in `research.md` §3. All other CQs (CQ1, CQ3–CQ10) stand.

---

## (A) Matches — spec/implementation items confirmed-correct

| # | Item | Evidence | Status |
|---|------|----------|--------|
| A1 | **Crisp pixel scaling** (nearest-neighbor, no blur) | `styles.css` `image-rendering: pixelated`; `config.ts` `baseWidth:240/baseHeight:160`; FR-009 / SC-005 | ✅ Matches observer "16×16 base, pixelated" |
| A2 | **GBA 3:2 base stage, 240×160** | `config.ts` lines 8–9; `.stage aspect-ratio: 3/2` | ✅ Matches GBA overworld framing |
| A3 | **DOM-panel grass palette (warm yellow-green)** | `styles.css` `--mc-grass-1/2/3 = #8fc94e/#5f9e36/#3f7a2a` | ✅ Close to observer's `#5aaa3a–#6ab83a` warm range |
| A4 | **Parchment + dark-ink text surfaces** | `.textbox`/`.explain` use `--mc-parch` + `--mc-ink` | ✅ Reasonable Zelda text direction |
| A5 | **Chunky tactile GBA buttons** | `.btn` beveled box-shadow + `:active` press affordance | ✅ Spirit of observer's "action buttons" (shape differs — see CQ6) |
| A6 | **Decision buttons keep semantic color** (green=trust, red=report) | `.btn-trust`/`.btn-report` | ✅ Aligned; preserves gameplay semantics |
| A7 | **Gold as accent, not dominant** | `--mc-gold` used as trim only | ✅ Observer allows golden-brown accents |
| A8 | **Speech-state indicators already implemented** (`✓` resolved / `!?` arguing) | `overworld.ts drawSpeechIcon`; matches FR-005 | ✅ Functionally present (visual style to be reskinned in Phase 2) |
| A9 | **Per-level "new neighborhood" intent** | `LEVEL_PALETTES` in `overworld.ts` | ⚠️ Mechanic matches a Zelda sensibility, but current hues diverge — see CQ3 |

---

## (B) Divergences — implementation CONFLICTS with the target

### B1 — **HUD is ornate blue/gold plates; target is minimal floating.** *(largest conflict)*
- **Current:** `.hud .chip` = blue gradient plates with gold border + gold text spanning the top
  (`styles.css` lines 274–284); `hud.ts` renders 3 text chips ("FASE 1", "⏱ 60", "★ 0") +
  an "ALIENAÇÃO" plate bar.
- **Target:** "MINIMAL & FLOATING … hearts top-left, action buttons top-right, rupee counter
  bottom-right … float DIRECTLY on the scene with minimal/no backing plates … does not
  compete with the overworld."
- **Verdict:** These are **opposite directions**. FR-001/SC-001 say "cohesive Minish Cap
  style" — and the references *define* that style as minimal floating HUD.

### B2 — **Overworld grass is pastel/multicolored; target is warm saturated yellow-green.**
- **Current:** `overworld.ts LEVEL_PALETTES` are explicitly pastels, including
  **blue-teal** (`#bcd6e0`), **purple** (`#cbb8d8`), **pink** (`#e0b6b6`). Comment literally
  says "pastéis". Tree border is a muted blue-green `#5a7a4a`/`#6e9456`.
- **Target:** "warm saturated yellow-green grass … bright, evenly-lit, storybook daytime.
  No dramatic shadows."
- **Internal inconsistency:** `ASSET_MANIFEST.md` §general references the *warm* CSS palette
  (`#8fc94e/#5f9e36/#3f7a2a`), NOT the canvas pastels. So the asset plan and the canvas
  disagree with each other.
- **Verdict:** Diverges hard; blue/purple/pink levels will never read as Minish Cap.

### B3 — **Hero is a red-cap generic humanoid; target is green-cap chibi Link.**
- **Current:** `drawTrainer` → ~10×15px, red hat `#e86a6a`, blue body `#3a6ea5`, head:body
  ≈ 5:7 (NOT chibi). Spec assumption line 124 & ASSET_MANIFEST §1 both **commit to "red cap"**.
- **Target:** "EXTREME chibi, head:body ≈ 1:1 … BRIGHT GREEN Phrygian cap that
  DROOPS/TRAILS backward (iconic silhouette), blonde hair, green tunic."
- **Verdict:** Color (red vs green), proportion (5:7 vs 1:1), and silhouette (no droop vs
  trailing cap) all conflict.

### B4 — **Foliage is rectangular blocks; target is round puffy-cloud canopies.**
- **Current:** tree "border" is `fillRect` blocks (`#5a7a4a`/`#6e9456`), no trunks, no shading.
- **Target:** "large ROUND PUFFY cloud-like canopies with 3D highlight(top-left)/shadow
  (bottom-right) shading, thick brown trunks, taller than player."
- **Manifest gap:** ASSET_MANIFEST §4 specifies tree COLORS ("2–3 tons de verde + sombra",
  brown trunks) but is **silent on the SHAPE**.
- **Verdict:** Blocky/conical canopies will not read as Minish Cap.

### B5 — **Paths have hard `fillRect` seams; target is soft-blended.**
- **Current:** `overworld.ts` draws the path as a hard cross of `fillRect`s.
- **Target:** "Paths have SOFT blended edges into grass (no harsh seams)."
- **Verdict:** Diverges; manifest §3 already leans soft ("bordas suaves mas pixeladas") —
  needs to be an acceptance criterion, not just a note.

### B6 — **Display font is wide/chunky; target is compact ~4–5px.**
- **Current:** "Press Start 2P" (wide ~8px, arcade feel) for display, "VT323" for body.
- **Target:** "compact blocky pixel font, white, mixed case, ~4–5px wide."
- **Verdict:** Press Start 2P reads "NES arcade", not "GBA storybook". Minor but pervasive.

### B7 — **Ornate stage cartridge border not present in references.**
- **Current:** `.stage` has a heavy blue+gold box-shadow ring (styles.css lines 121–128).
- **Target:** references show the scene filling the screen edge-to-edge (Minish Cap has no
  ornate border during gameplay).
- **Verdict:** Embellishment not in source; low impact (it's the letterbox frame).

---

## (C) Spec gaps / vagueness — target is concrete, spec is silent

| # | Topic | Spec says | Observer says | Gap |
|---|-------|-----------|---------------|-----|
| C1 | **HUD weight** | FR-001: "ornate … framed borders" | minimal floating, no plates | Silent on weight; spec leans ornate, refs say minimal |
| C2 | **Hero proportion** | silent | extreme chibi ≈ 1:1 | Not specified anywhere |
| C3 | **Hero cap color/silhouette** | "retains red cap" (assumption) | green drooping/trailing | Direct conflict w/ assumption |
| C4 | **Foliage shape** | FR-004: "trees, bushes, rocks" | puffy-cloud round canopies | Shape unspecified |
| C5 | **Per-level palette band** | FR-003: "preserve palette variation" | warm yellow-green only | Hue band unconstrained → pastels crept in |
| C6 | **Path edges** | silent | soft blended | Not an acceptance criterion |
| C7 | **Tile flatness** | FR-003: "seamlessly tiled" | 2–3 shade per-tile texture | "Tiled" ≠ "textured"; flat tiles pass FR-003 today |
| C8 | **Dialogue box** | FR-001/AC-2: "ornate framed, corner-stud" | **UNVALIDATED by refs** | Spec over-specs an unconfirmed surface |
| C9 | **HUD content mapping** | silent | hearts/rupee/action-buttons | Game has level/time/score/alienation, not health/rupees — mapping undefined |
| C10 | **Typography width** | "pixel typography" | ~4–5px compact | Which font/width is unspecified |

---

## (D) Clarify-question candidates (prioritized, with recommended option)

> Each is a spec-level decision. "Impact" = effect on architecture / assets / acceptance.

### CQ1 — [CRITICAL] HUD: keep ornate blue/gold plates OR move to minimal floating?
- **Decision needed:** Adopt the references' minimal floating HUD, retiring the `.chip`
  blue/gold plates.
- **Impact:** Styles `styles.css` HUD block + `hud.ts` structure; defines the top-of-screen
  visual language; central to FR-001/SC-001 acceptance (refs define "Minish Cap style" here).
- **RECOMMENDED: Move to minimal floating.** Map the game's 4 stats onto floating iconographic
  widgets placed directly on the scene: a compact district/level glyph, a **clock icon + digits**
  for time, a **star + digits** for score, and a **slim alienation meter** — each with a thin
  1px dark outline + subtle drop shadow, **no blue/gold plate**. Keep the purple alienation
  gradient (game identity). Rationale: this is the single most emphatic point in the observer
  report and the cheapest high-impact change (CSS/DOM only, no sprite rework).

### CQ2 — [HIGH, rework-risk] Hero: red cap (current) OR green drooping cap (target)?
- **Decision needed:** Adopt the authentic green drooping/trailing Phrygian cap + blonde hair +
  green tunic, superseding the "red cap" assumption.
- **Impact:** Blocks `hero_walk.png` production (8 frames × 4 dirs). Most expensive asset to
  redo. Also resolves the red-vs-green brand tension (spec treats RED as the hero/alert color).
- **RECOMMENDED: Switch to green drooping cap.** Resolve the brand tension by letting the hero
  wear the authentic green, while RED is **retained exclusively for alienation/alert/Denunciar**
  semantics (where it already lives in `.btn-report`, `.marker`, alienation bar). Get sign-off
  **before** sprite production. Rationale: FR-010/SC-001 require faithful match to references;
  a red-cap hero fails that review and forces a full sheet redraw.

### CQ3 — [HIGH] Per-level palette: keep pastel hue rotation OR constrain to warm greens?
- **Decision needed:** Replace the pastel per-level hues (blue/purple/pink) with warm
  yellow-green value/saturation shifts only.
- **Impact:** `overworld.ts LEVEL_PALETTES` (6 levels), tileset palette-variation support
  (FR-003), and SC-002 (perceived polish). Also reconciles the manifest-vs-canvas inconsistency.
- **RECOMMENDED: Constrain to a warm-green band.** Keep per-level variation (it's a nice
  "new neighborhood" mechanic) but restrict hue to warm yellow-green → emerald → golden-green
  autumn — never blue/purple/pink. Repull all 6 palettes from the warm CSS family
  (`--mc-grass-*`). Update ASSET_MANIFEST §general to cite the observer's exact hues and make
  the warm band an explicit constraint.

### CQ4 — [HIGH, rework-risk] Foliage: enforce the puffy-cloud canopy silhouette?
- **Decision needed:** Make "round puffy-cloud canopy + top-left highlight / bottom-right
  shadow + thick brown trunk, taller than player" a hard acceptance criterion for trees/bushes.
- **Impact:** Blocks `props_nature.png`; ASSET_MANIFEST §4 style notes; FR-004 acceptance.
- **RECOMMENDED: Yes, enforce it.** Add the silhouette + 3D shading rule to ASSET_MANIFEST §4
  and to FR-004's acceptance text. Rationale: shape is the foliage signature the observer named
  explicitly; the manifest currently only constrains color, so a blocky/conical tree would pass.

### CQ5 — [MEDIUM] Dialogue box: keep fully ornate OR right-size (unvalidated by refs)?
- **Decision needed:** Reduce the `.textbox` chrome (drop corner gold rivets + 7-layer
  box-shadow) to a single blue frame + thin gold inner line + parchment, OR keep as-is.
- **Impact:** Styles only (no sprite) — cheap. The observer explicitly flags dialogue framing
  as **UNVALIDATED** by these 4 overworld references.
- **RECOMMENDED: Right-size, don't remove.** Zelda dialogue boxes ARE a series signature and
  FR-001/AC-2 explicitly require a framed border — removing the frame entirely would feel wrong.
  But the current textbox is the heaviest chrome in the UI; trim it to one blue frame + thin gold
  inner line + parchment, drop the rivets and the 7-layer shadow stack. Medium priority: not
  contradicted by refs, just unconfirmed and currently over-specced.

### CQ6 — [MEDIUM] HUD content: fake hearts/rupees OR map game stats to iconographic badges?
- **Decision needed:** How literally to adopt Minish Cap iconography given different stats
  (this game has level/time/score/alienation, not health/rupees/magic).
- **Impact:** `hud.ts` structure + icon assets; FR-001 interpretation.
- **RECOMMENDED: Map stats to the FORM, don't fake the CONTENT.** Do not invent hearts/rupees
  (confusing + dishonest to mechanics). Render each stat as a small **circular light-beveled
  icon badge** (clock=⏱, star=★, a district glyph for level) with tiny white digits, floating
  in the top corners — matching the observer's "circular light-beveled frames." Keep alienation
  as a slim meter. This adopts the references' visual form without faking their content.

### CQ7 — [MEDIUM, rework-risk] Hero/NPC chibi ratio: ~40% head (manifest) OR ~50% (target)?
- **Decision needed:** Pin the exact head:body ratio.
- **Impact:** Affects `hero_walk.png` AND `npc_townsfolk_sheet.png` (8 variations). ASSET_MANIFEST
  §general says "~40%"; observer says "extreme chibi ≈ 1:1" (~50%).
- **RECOMMENDED: Adopt ~50% (extreme chibi, ≈1:1).** Apply uniformly to hero and all NPCs, and
  update the manifest's "40%" to "~50%". Rationale: 40% reads as a generic RPG sprite; the
  extreme chibi is what makes it read as Minish Cap.

### CQ8 — [LOW–MEDIUM] Typography: Press Start 2P/VT323 OR authentic compact GBA font?
- **Decision needed:** Keep current fonts OR adopt a ~4–5px compact pixel face.
- **Impact:** All Phase 1 text surfaces (already shipped); `index.html` font import.
- **RECOMMENDED: Split usage.** Keep "Press Start 2P" only for major display (titles, verdicts);
  switch body/dialogue/HUD to a compact 4–5px GBA-style face (verify CC0/CC-BY licensing — e.g.
  candidates in the "Pixelify"/"Silkscreen"/"DotGothic16" family). Rationale: raises fidelity
  without a full retype; cheap to change since fonts are just `@import`ed.

### CQ9 — [LOW] Stage border: ornate cartridge frame OR edge-to-edge scene?
- **Decision needed:** Keep the blue+gold stage ring OR let the scene fill the screen.
- **Impact:** `.stage` chrome; minor (letterbox only).
- **RECOMMENDED: Simplify to a thin dark bezel.** Drop the heavy blue+gold ring; keep a subtle
  dark bezel for the letterbox so the scene reads edge-to-edge like the references. Low priority.

### CQ10 — [LOW] Confirm soft paths + textured tiles as acceptance criteria?
- **Decision needed:** Make "soft-blended path edges" and "2–3 shade per-tile texture" explicit.
- **Impact:** FR-003 acceptance; tileset spec. Manifest already leans this way.
- **RECOMMENDED: Yes — add both as explicit FR-003 acceptance bullets** so flat tiles and hard
  seams fail review.

---

## (E) Rework-risk flags (resolve BEFORE producing the asset)

| Risk | Asset affected | Blocks on | Severity |
|------|----------------|-----------|----------|
| **Hero cap color + droop silhouette + chibi ratio** | `hero_walk.png` | CQ2 + CQ7 | 🔴 **CRITICAL** — full sheet redraw if wrong; get sign-off first |
| **Tree/bush canopy shape** | `props_nature.png` | CQ4 | 🟠 **HIGH** — shape unspecified in manifest |
| **Per-level palette band (pastel vs warm-green)** | `tileset_ground.png` + 6 level palettes | CQ3 | 🟠 **HIGH** — affects all tilesets + palette-swap system |
| **NPC chibi ratio + facing (front/three-quarter vs side)** | `npc_townsfolk_sheet.png` (8 variations) | CQ7 | 🟡 **MEDIUM** — pairs currently face each other sideways; observer says front/three-quarter |
| **Font swap** (if adopted) | All Phase 1 CSS | CQ8 | 🟡 **LOW–MED** — cheap (`@import` only) |
| **HUD chrome** | CSS/DOM only | CQ1/CQ6 | 🟢 **LOW** rework, but **HIGH** visual impact — decision, not a risk |

**Cheap-to-change (no rework risk, pure decision):** dialogue box weight (CQ5), stage border
(CQ9), path/tile acceptance text (CQ10).

---

## Suggested next step
Lock **CQ1, CQ2, CQ3, CQ4, CQ7** first (they gate every Phase 2 sprite/tileset and the HUD
direction). CQ5–CQ10 can be settled in parallel. Once decided, update `spec.md` (FR/AC/SC) and
`ASSET_MANIFEST.md` (style notes + palette band + shape criteria) so Phase 2 production has a
single unambiguous target.
