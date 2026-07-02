# Feature Specification: Minish Cap-Inspired Visual Overhaul

**Feature Branch**: `001-minish-cap-ui`

**Created**: 2026-06-28

**Status**: Draft

**Input**: User description: "We need to improve this game's UI/UX. Right now it's a very simple 2D game, but I want it to look more like The Legend of Zelda: The Minish Cap. Reference images are in `references/`. Sprites and textures can be sourced from free web sources."

## Clarifications

### Session 2026-06-28

- Q: HUD chrome direction — keep the current ornate royal-blue/gold plates spanning the top, or follow the references' minimal floating treatment? → A: Minimal floating icon badges (level/time/score + slim alienation meter), with no ornate backing plates.
- Q: Hero identity — should the hero replicate Minish Cap's Link (green cap), or be an original character? → A: An **original detective heroine** (matches the "Detetiv.ia" theme); the Minish Cap art *style* is preserved (chibi proportions, warm palette, trailing silhouette), but the hero is **not** a Link replica. The references benchmark the world/UI style; FR-010 applies to overall style fidelity.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Immersive On-Screen UI (Priority: P1)

A player launches the game and every screen — title, dialogue boxes, HUD, decision buttons (Confiável/Denunciar), feedback, and end screens — is presented in a cohesive ornate pixel-art style with framed borders, pixel typography, and a warm color palette that evokes The Minish Cap, replacing the previous plain/simple look.

**Why this priority**: The on-screen UI is the fastest, highest-impact surface to restyle and requires no external art assets; it immediately raises perceived quality and sets the visual tone everything else builds on.

**Independent Test**: Start the game, advance through the title → overworld → dialogue → decision → feedback → end screens, and confirm each reflects the cohesive Minish Cap visual style.

**Acceptance Scenarios**:

1. **Given** the game is launched, **When** the player views the title screen, **Then** it displays an atmospheric, framed title-card with pixel typography and a warm palette matching the references.
2. **Given** the player is in a dialogue, **When** a dialogue box appears, **Then** it shows an ornate framed border with corner-stud detailing, a parchment-toned interior, and pixel-font text.
3. **Given** the player must decide, **When** the Confiável/Denunciar buttons appear, **Then** they render as chunky GBA-style buttons with clear hover/press affordances.

---

### User Story 2 - Textured Tile-Based Overworld (Priority: P2)

A player explores the overworld and sees a textured environment — tiled grass and paths with decorative props (trees, bushes, rocks, flowers/fences) — instead of flat shapes, giving the world the cozy, detailed adventure feel of The Minish Cap. Per-level visual variation is preserved.

**Why this priority**: The environment is the largest on-screen area and the biggest driver of the "looks like Minish Cap" impression after the UI chrome.

**Independent Test**: Enter the overworld on any level and confirm the ground is textured/tiled with props around the border, and that different levels show their intended palette variation.

**Acceptance Scenarios**:

1. **Given** the player is on the overworld, **When** the scene renders, **Then** the ground is drawn as seamlessly tiled textures (grass/path) rather than flat fills.
2. **Given** a level with its own palette, **When** it loads, **Then** the tiled ground adopts that level's color variation.
3. **Given** the overworld border, **When** the scene renders, **Then** decorative props (trees/bushes/rocks) appear, consistent with the environment aesthetic.

---

### User Story 3 - Animated Hero Character (Priority: P3)

The player's detective heroine moves through the world as an animated sprite with a distinct walk cycle for each direction she faces (up/down/left/right), instead of a static simple shape.

**Why this priority**: The hero is the player's focal point; proper directional animation is core to feeling like a GBA adventure.

**Independent Test**: Walk in all four directions and confirm the hero displays the correct facing-direction walk animation in each.

**Acceptance Scenarios**:

1. **Given** the hero is moving downward, **When** the player presses the down control, **Then** the hero animates its downward walk cycle.
2. **Given** the hero changes direction, **When** the player turns left/right/up, **Then** the sprite switches to the matching directional frames.
3. **Given** the hero stops, **When** movement ceases, **Then** the sprite settles to an idle/standing frame without flicker.

---

### User Story 4 - Sprited NPCs with Speech States (Priority: P4)

Non-player characters appear as varied villager sprites (not plain shapes) and show speech-state indicators (e.g., alert/question/confirm) when approached, while the existing per-challenge decision and feedback systems continue to work unchanged.

**Why this priority**: NPCs populate the world and complete the adventure feel; the decision/feedback loop they drive must remain intact, so this validates visual and functional coexistence.

**Independent Test**: Approach several NPCs, observe their sprites and speech indicators, then complete a Confiável/Denunciar decision and confirm feedback still functions.

**Acceptance Scenarios**:

1. **Given** NPCs are spawned on the overworld, **When** the scene renders, **Then** each NPC appears as a generic villager sprite with visible variety across the pair.
2. **Given** the player approaches an NPC, **When** interaction triggers, **Then** a speech-state indicator (alert/question/confirm) appears over the NPC.
3. **Given** a challenge is active, **When** the player submits a Confiável/Denunciar decision, **Then** the decision/feedback flow behaves exactly as before (no functional regression).

---

### Edge Cases

- A needed art asset is only available under a restrictive license (e.g., share-alike/non-commercial) → substitute a CC0/CC-BY alternative, or fall back to a CSS-drawn solution where possible; record the substitution.
- A chosen sprite/tile size doesn't fit the pre-defined NPC spawn layout (designed for up to 8 pairs per level) → assets must be adapted to fit existing spawn positions, not the reverse.
- Per-level palette swapping conflicts with tiled ground colors → tilesets must support the palette-variation system already in use.
- A specific detail shown in `references/` cannot be matched by any free asset → approximate as closely as possible and document the gap for review.
- Large art payloads risk slowing load/performance → keep asset sizes reasonable so the game runs smoothly on typical hardware.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every on-screen UI surface (title, dialogue, HUD, decision buttons, feedback, end screens) MUST adopt a cohesive Minish Cap pixel-art style — pixel typography and a warm palette consistent with the `references/`. The HUD MUST follow the references' **minimal floating** treatment (status badges/meters rendered directly on the scene, with **no ornate backing plates**); framed/bordered chrome is reserved for the title card, dialogue, and decision surfaces.
- **FR-002**: The hero character MUST be rendered as an animated sprite with a walk cycle for each of the four directions (up, down, left, right) and a clear idle frame.
- **FR-003**: The overworld ground MUST be rendered as seamlessly tiled textures (grass/path) and MUST preserve the existing per-level palette variation.
- **FR-004**: The overworld MUST include decorative environment props (trees, bushes, rocks, and flowers/fences) consistent with the Minish Cap aesthetic.
- **FR-005**: NPCs MUST be rendered as generic villager sprites with visible variety, and MUST display speech-state indicators (alert/question/confirm) on interaction.
- **FR-006**: The visual overhaul MUST NOT change the core gameplay loop, decision mechanics (Confiável/Denunciar), scoring, the alienation system, or the per-challenge content system.
- **FR-007**: The overhaul MUST NOT alter any user-facing text; all copy MUST remain in Portuguese (pt-BR).
- **FR-008**: Every third-party art asset used MUST be freely licensed (CC0 or CC-BY) and listed with proper attribution; no proprietary or copyrighted Minish Cap assets may be bundled.
- **FR-009**: The game MUST remain performant — loading and running smoothly in a modern browser on typical hardware at the fixed 3:2 stage, with crisp (non-blurry) pixel scaling.
- **FR-010**: The final look MUST be reviewed against the `references/` images and accepted as a faithful Minish Cap-style interpretation.

### Key Entities *(include if feature involves data)*

- **Art Asset**: A sprite sheet or tileset (characters, tiles, props, UI frames) acquired from a free source, carrying a license (CC0/CC-BY) and an attribution record.
- **Walk Cycle**: The set of animation frames for a character per facing direction.
- **Tile**: A reusable ground/prop texture unit used to compose the overworld.
- **Speech-State Indicator**: A visual balloon/icon over an NPC reflecting its interaction state (alert, question, confirm).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of game screens (title, overworld, dialogue, decision, feedback, HUD, end) reflect the cohesive Minish Cap visual style, confirmed by review against the `references/` plates.
- **SC-002**: A first-time player perceives the game as a polished retro adventure rather than a simple prototype (qualitative, validated via user review).
- **SC-003**: The hero animates smoothly in all four directions during movement with no visible flicker or tearing.
- **SC-004**: 100% of bundled art assets are freely licensed (CC0 or CC-BY) with a complete attribution file; zero proprietary assets included.
- **SC-005**: The game loads and runs at full speed in a modern browser on typical hardware, with the fixed 3:2 stage displaying crisp (non-blurry) pixel scaling.
- **SC-006**: No gameplay regressions — completing a full level confirms the decision/scoring/alienation loop behaves identically to the pre-overhaul game.
- **SC-007**: All user-facing text remains in Portuguese (pt-BR) across every screen.

## Assumptions

- The overhaul is visual/UI only; no new gameplay mechanics, levels, scoring, or content are introduced.
- The fixed 3:2 stage layout and the existing screen architecture are reused as-is.
- A single cohesive primary art pack (Minish Cap-styled) is preferred over mixing many unrelated sources, to maximize visual unity.
- The hero is an **original detective heroine** in the Minish Cap chibi style (not a Link replica), fitting the "Detetiv.ia" theme — appearance defined by art direction in `research.md` §3. The references benchmark the world/UI *style*; FR-010 applies to overall style fidelity, not to replicating Link.
- NPCs are rendered as generic villager sprites; per-challenge decision images remain where they are today, so there is no conflict between fixed NPC sprites and varying challenge images.
- "Free sources" means CC0 or CC-BY; share-alike (CC-BY-SA) and non-commercial (CC-BY-NC) licenses are avoided unless explicitly accepted.
- Pixel art is displayed with crisp (nearest-neighbor) upscaling; no anti-aliased or blurry scaling.
- All user-facing copy and code comments remain in Portuguese (pt-BR).
- The images in `references/` are the authoritative visual target; where a free asset cannot match a specific detail, the closest approximation is acceptable and will be documented.
