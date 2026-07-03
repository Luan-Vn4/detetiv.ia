// ============================================================================
// Overworld estilo Pokémon/GBA: o herói anda por um espaço fechado (um trecho
// da cidade) onde pares de estranhos discutem se uma imagem é IA ou não.
// Renderizado num <canvas> em resolução base do GBA (240x160) e escalado por
// CSS com pixelação. Cada FASE tem seu próprio cenário visual (Praça, Centro,
// Shopping, Café, Campus, Metrô) delegado a módulos em src/ui/scenarios/.
//
// NPCs, herói e props modernos são desenhados proceduralmente com primitivas
// de canvas (arte original CC0 do projeto) — sem dependência de spritesheets
// medievais. Mantém o estilo chibi pixel-art do Minish Cap (paleta quente,
// proporções ~50% chibi, folhagem fofa, tipografia pixelada).
// ============================================================================

import { preloadAssets } from "../assets";
import { CONFIG } from "../config";
import type { Challenge } from "../types";
import { createScenarios, scenarioForLevel } from "./scenarios";
import type { Scenario, SolidRect } from "./scenarios/types";

// ============================================================================
// Registro de pré-carregamento: apenas tileset de chão e árvores (CC0).
// NPCs e herói são desenhados proceduralmente (arte original CC0).
// ============================================================================
void preloadAssets([
  {
    id: "tileset_ground",
    url: "./assets/tileset_ground.png",
    license: "CC0",
    attribution: "Puny World by Punyo (CC0) - https://opengameart.org/content/puny-world",
    frameWidth: 16,
    frameHeight: 16,
  },
  {
    id: "props_nature",
    url: "./assets/props_nature.png",
    license: "CC0",
    attribution: "Tree sprite (OpenGameArt, CC0)",
    frameWidth: 48,
    frameHeight: 76,
  },
]);

// Re-exporta SolidRect para compatibilidade com módulos que importam de overworld.
export type { SolidRect } from "./scenarios/types";

interface NPCSpot {
  pair: number;
  x: number;
  y: number;
}

// Posições fixas (em coordenadas base) para até 8 pares, bem espalhadas.
// Compartilhadas entre todos os cenários — nenhum cenário pode redefinir.
const SPOTS = [
  { x: 58, y: 56 },
  { x: 178, y: 56 },
  { x: 58, y: 112 },
  { x: 178, y: 112 },
  { x: 118, y: 44 },
  { x: 118, y: 120 },
  { x: 40, y: 84 },
  { x: 200, y: 84 },
];

// ============================================================================
// Outfits modernos para NPCs — compõem figuras chibi (hoodies, camisetas,
// calças jeans, tênis, celular, fone, mochila, boné). Arte original CC0.
// ============================================================================
interface ModernOutfit {
  skin: string;
  hair: string;
  hairStyle: "short" | "bob" | "cap" | "hood" | "bun" | "ponytail";
  top: string;
  topShade: string;
  bottom: string;
  shoes: string;
  accessory?: "phone" | "headphones" | "backpack" | "coffee";
}

const OUTFITS: readonly ModernOutfit[] = [
  {
    skin: "#f0c9a0",
    hair: "#3a2818",
    hairStyle: "short",
    top: "#3a6ea5",
    topShade: "#2a5278",
    bottom: "#2a3a5a",
    shoes: "#1a1a2a",
    accessory: "headphones",
  },
  {
    skin: "#e0b888",
    hair: "#5a3818",
    hairStyle: "bob",
    top: "#d8d8d8",
    topShade: "#a8a8a8",
    bottom: "#8a6a3a",
    shoes: "#3a2a1a",
    accessory: "phone",
  },
  {
    skin: "#f0c9a0",
    hair: "#2a1810",
    hairStyle: "cap",
    top: "#4a8a3a",
    topShade: "#3a6a2a",
    bottom: "#2a2a3a",
    shoes: "#1a1a2a",
    accessory: "backpack",
  },
  {
    skin: "#d8a878",
    hair: "#8a4a20",
    hairStyle: "ponytail",
    top: "#c87848",
    topShade: "#a85828",
    bottom: "#3a3a4a",
    shoes: "#2a2a3a",
    accessory: "phone",
  },
  {
    skin: "#f0c9a0",
    hair: "#4a3828",
    hairStyle: "hood",
    top: "#6a6a7a",
    topShade: "#4a4a5a",
    bottom: "#2a2a3a",
    shoes: "#1a1a2a",
  },
  {
    skin: "#e0b888",
    hair: "#c8a838",
    hairStyle: "short",
    top: "#e8c038",
    topShade: "#c8a018",
    bottom: "#3a4a6a",
    shoes: "#2a2a3a",
    accessory: "coffee",
  },
  {
    skin: "#d8a878",
    hair: "#2a1810",
    hairStyle: "bun",
    top: "#7a8a4a",
    topShade: "#5a6a2a",
    bottom: "#4a3a2a",
    shoes: "#3a2a1a",
    accessory: "backpack",
  },
  {
    skin: "#f0c9a0",
    hair: "#6a4828",
    hairStyle: "bob",
    top: "#3a8a8a",
    topShade: "#2a6a6a",
    bottom: "#2a3a4a",
    shoes: "#1a2a2a",
    accessory: "phone",
  },
];

export interface Overworld {
  canvas: HTMLCanvasElement;
  setLevel(level: number, challenges: Challenge[]): void;
  update(keys: Set<string>): void;
  render(solved: Set<number>): void;
  nearestInteractable(solved: Set<number>): number | null;
}

export function createOverworld(): Overworld {
  const W = CONFIG.baseWidth;
  const H = CONFIG.baseHeight;
  const canvas = document.createElement("canvas");
  canvas.id = "overworld-canvas";
  canvas.width = W;
  canvas.height = H;
  const ctx = (() => {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Contexto 2D indisponível para o canvas do overworld.");
    return context;
  })();
  ctx.imageSmoothingEnabled = false;

  // ---- Cenários visuais (um por nível) ----
  const scenarios = createScenarios(ctx, W, H);
  let activeScenario: Scenario = scenarios[0];
  let activeSolids: SolidRect[] = activeScenario.solids();

  const player = {
    x: W / 2,
    y: H / 2 + 10,
    facing: "down" as "down" | "up" | "left" | "right",
  };
  let moving = false;
  let walkTimer = 0;
  const HERO_STEP_FRAMES = 8;
  let npcs: NPCSpot[] = [];
  let frameCount = 0;

  const minX = 18,
    maxX = W - 26,
    minY = 30,
    maxY = H - 26;

  // Caixa de colisão do herói (corpo, sem cabeça) — 8×6 px centrada nos pés.
  const HERO_BOX_W = 8;
  const HERO_BOX_H = 6;
  const HERO_OFFSET_X = -4;
  const HERO_OFFSET_Y = 8;

  // Caixa de colisão dos NPCs — 10×6 px nos pés de cada personagem.
  const NPC_BOX_W = 10;
  const NPC_BOX_H = 6;
  const NPC_OFFSET_X = 3;
  const NPC_OFFSET_Y = 8;

  /** Verifica colisão AABB entre a caixa do herói e qualquer retângulo sólido. */
  function collides(px: number, py: number): boolean {
    const bx = px + HERO_OFFSET_X;
    const by = py + HERO_OFFSET_Y;
    // Sólidos estáticos (props + bordas do cenário ativo).
    for (const s of activeSolids) {
      if (bx < s.x + s.w && bx + HERO_BOX_W > s.x && by < s.y + s.h && by + HERO_BOX_H > s.y) {
        return true;
      }
    }
    // NPCs dinâmicos (pares): personagem esq em (n.x-14), dir em (n.x+2).
    for (const n of npcs) {
      const lx = n.x - 14 + NPC_OFFSET_X;
      const rx = n.x + 2 + NPC_OFFSET_X;
      const ny = n.y + NPC_OFFSET_Y;
      if (
        bx < lx + NPC_BOX_W &&
        bx + HERO_BOX_W > lx &&
        by < ny + NPC_BOX_H &&
        by + HERO_BOX_H > ny
      ) {
        return true;
      }
      if (
        bx < rx + NPC_BOX_W &&
        bx + HERO_BOX_W > rx &&
        by < ny + NPC_BOX_H &&
        by + HERO_BOX_H > ny
      ) {
        return true;
      }
    }
    return false;
  }

  function setLevel(lvl: number, challenges: Challenge[]): void {
    activeScenario = scenarioForLevel(scenarios, lvl);
    activeSolids = activeScenario.solids();
    npcs = challenges.map((c, i) => {
      const ov = activeScenario.spotOverrides?.[i];
      return { pair: c.pair, x: ov?.x ?? SPOTS[i].x, y: ov?.y ?? SPOTS[i].y };
    });
    player.x = W / 2;
    player.y = H / 2 + 12;
  }

  function update(keys: Set<string>): void {
    const s = CONFIG.playerSpeed;
    let dx = 0,
      dy = 0;
    if (keys.has("ArrowLeft") || keys.has("KeyA")) {
      dx -= s;
      player.facing = "left";
    }
    if (keys.has("ArrowRight") || keys.has("KeyD")) {
      dx += s;
      player.facing = "right";
    }
    if (keys.has("ArrowUp") || keys.has("KeyW")) {
      dy -= s;
      player.facing = "up";
    }
    if (keys.has("ArrowDown") || keys.has("KeyS")) {
      dy += s;
      player.facing = "down";
    }

    // Colisão por eixo (slide ao longo de paredes): testa X e Y separadamente.
    const nx = Math.min(maxX, Math.max(minX, player.x + dx));
    if (!collides(nx, player.y)) {
      player.x = nx;
    }
    const ny = Math.min(maxY, Math.max(minY, player.y + dy));
    if (!collides(player.x, ny)) {
      player.y = ny;
    }

    moving = dx !== 0 || dy !== 0;
    if (moving) walkTimer++;
  }

  function nearestInteractable(solved: Set<number>): number | null {
    let best: number | null = null;
    let bestDist: number = CONFIG.interactRadius;
    for (const n of npcs) {
      if (solved.has(n.pair)) continue;
      const d = Math.hypot(n.x + 6 - player.x, n.y + 6 - player.y);
      if (d < bestDist) {
        bestDist = d;
        best = n.pair;
      }
    }
    return best;
  }

  // ========================================================================
  // Desenho de NPCs modernos (chibi ~50%, 16x16) — arte original CC0.
  // Composição: sombra → pernas → tênis → tronco → braços → cabeça → cabelo
  // → acessório (celular/fone/mochila/café). Bob sutil para "respiração".
  // ========================================================================
  function drawModernNPC(
    cx: number,
    cy: number,
    outfit: ModernOutfit,
    flip: boolean,
    bob: number,
  ): void {
    const x = Math.round(cx);
    const y = Math.round(cy) + bob;

    ctx.save();
    if (flip) {
      ctx.translate(x + 16, y);
      ctx.scale(-1, 1);
    } else {
      ctx.translate(x, y);
    }

    // Sombra elíptica suave no chão.
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = "#1a2a14";
    ctx.beginPath();
    ctx.ellipse(8, 15, 5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Pernas (calça jeans/calçada).
    ctx.fillStyle = outfit.bottom;
    ctx.fillRect(4, 12, 3, 3);
    ctx.fillRect(9, 12, 3, 3);

    // Tênis/sapatos.
    ctx.fillStyle = outfit.shoes;
    ctx.fillRect(4, 14, 3, 1);
    ctx.fillRect(9, 14, 3, 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(4, 14, 1, 1);
    ctx.fillRect(9, 14, 1, 1);

    // Tronco (blusa/hoodie/camiseta).
    ctx.fillStyle = outfit.top;
    ctx.fillRect(3, 8, 10, 5);
    ctx.fillStyle = outfit.topShade;
    ctx.fillRect(3, 12, 10, 1);

    // Braços.
    ctx.fillStyle = outfit.top;
    ctx.fillRect(2, 9, 1, 3);
    ctx.fillRect(13, 9, 1, 3);
    ctx.fillStyle = outfit.skin;
    ctx.fillRect(2, 12, 1, 1);
    ctx.fillRect(13, 12, 1, 1);

    // Cabeça (chibi ~50%: ocupa y 1-7).
    ctx.fillStyle = outfit.skin;
    ctx.fillRect(4, 2, 8, 6);

    // Cabelo conforme estilo.
    ctx.fillStyle = outfit.hair;
    switch (outfit.hairStyle) {
      case "short":
        ctx.fillRect(4, 1, 8, 2);
        ctx.fillRect(4, 3, 1, 1);
        ctx.fillRect(11, 3, 1, 1);
        break;
      case "bob":
        ctx.fillRect(4, 1, 8, 2);
        ctx.fillRect(4, 3, 1, 3);
        ctx.fillRect(11, 3, 1, 3);
        break;
      case "cap":
        ctx.fillRect(4, 1, 8, 1);
        ctx.fillRect(3, 2, 9, 1);
        ctx.fillRect(11, 2, 3, 1);
        break;
      case "hood":
        ctx.fillRect(3, 1, 10, 4);
        ctx.fillRect(3, 5, 1, 1);
        ctx.fillRect(12, 5, 1, 1);
        break;
      case "bun":
        ctx.fillRect(7, 0, 2, 2);
        ctx.fillRect(4, 1, 8, 2);
        ctx.fillRect(4, 3, 1, 1);
        ctx.fillRect(11, 3, 1, 1);
        break;
      case "ponytail":
        ctx.fillRect(4, 1, 8, 2);
        ctx.fillRect(11, 2, 2, 4);
        break;
    }

    // Olhos (dois pixels escuros).
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(6, 5, 1, 1);
    ctx.fillRect(9, 5, 1, 1);

    // Acessórios modernos.
    if (outfit.accessory) {
      switch (outfit.accessory) {
        case "phone":
          ctx.fillStyle = "#1a1a2a";
          ctx.fillRect(13, 10, 2, 3);
          ctx.fillStyle = "#5a8ad8";
          ctx.fillRect(13, 10, 2, 1);
          break;
        case "headphones":
          ctx.fillStyle = "#2a2a3a";
          ctx.fillRect(5, 0, 6, 1);
          ctx.fillRect(4, 1, 1, 2);
          ctx.fillRect(11, 1, 1, 2);
          break;
        case "backpack":
          ctx.fillStyle = outfit.topShade;
          ctx.fillRect(2, 9, 2, 5);
          ctx.fillStyle = "#3a2a1a";
          ctx.fillRect(2, 8, 2, 1);
          break;
        case "coffee":
          ctx.fillStyle = "#fff";
          ctx.fillRect(13, 11, 2, 2);
          ctx.fillStyle = "#5a3018";
          ctx.fillRect(13, 11, 2, 1);
          break;
      }
    }

    ctx.restore();
  }

  // ========================================================================
  // Herói: detetive original (fedora cáqui, trench coat, lupa, bob ruivo,
  // sem vermelho). Desenhada proceduralmente com ciclo de caminhada de 4
  // quadros por direção. Vista esquerda = espelho da vista direita.
  // Arte original CC0 do projeto.
  // ========================================================================
  function drawHeroine(): void {
    const x = Math.round(player.x - 8);
    const y = Math.round(player.y);
    const f = player.facing;
    const frame = moving ? Math.floor(walkTimer / HERO_STEP_FRAMES) % 4 : 0;

    ctx.save();

    if (f === "left") {
      ctx.translate(x + 16, y);
      ctx.scale(-1, 1);
    } else {
      ctx.translate(x, y);
    }
    const view: "down" | "up" | "right" = f === "left" ? "right" : f;

    // Sombra elíptica no chão.
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "#1a2a14";
    ctx.beginPath();
    ctx.ellipse(8, 15, 5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Paleta da detetive (cáqui/âmbar — sem vermelho).
    const FEDORA = "#b08c4a";
    const FEDORA_DARK = "#8a6c30";
    const BAND = "#6a4818";
    const HAIR = "#a8420a";
    const COAT = "#c4a868";
    const COAT_DARK = "#a48848";
    const PANTS = "#3a2e1e";
    const BOOTS = "#2a1e0e";
    const SKIN = "#f0c9a0";
    const GLASS = "#d8c060";

    // ---- Pernas: ciclo de caminhada ----
    ctx.fillStyle = PANTS;
    if (view === "right") {
      if (frame === 0 || frame === 2) {
        ctx.fillRect(6, 12, 4, 3);
        ctx.fillStyle = BOOTS;
        ctx.fillRect(6, 14, 4, 1);
      } else if (frame === 1) {
        ctx.fillRect(7, 12, 3, 3);
        ctx.fillRect(4, 12, 3, 2);
        ctx.fillStyle = BOOTS;
        ctx.fillRect(7, 14, 3, 1);
        ctx.fillRect(4, 13, 3, 1);
      } else {
        ctx.fillRect(5, 12, 3, 3);
        ctx.fillRect(8, 12, 3, 2);
        ctx.fillStyle = BOOTS;
        ctx.fillRect(5, 14, 3, 1);
        ctx.fillRect(8, 13, 3, 1);
      }
    } else {
      if (frame === 0) {
        ctx.fillRect(4, 12, 3, 3);
        ctx.fillRect(9, 12, 3, 3);
        ctx.fillStyle = BOOTS;
        ctx.fillRect(4, 14, 3, 1);
        ctx.fillRect(9, 14, 3, 1);
      } else if (frame === 1) {
        ctx.fillRect(4, 12, 3, 3);
        ctx.fillRect(9, 12, 3, 2);
        ctx.fillStyle = BOOTS;
        ctx.fillRect(4, 15, 3, 1);
        ctx.fillRect(9, 13, 3, 1);
      } else if (frame === 2) {
        ctx.fillRect(3, 12, 3, 3);
        ctx.fillRect(10, 12, 3, 3);
        ctx.fillStyle = BOOTS;
        ctx.fillRect(3, 14, 3, 1);
        ctx.fillRect(10, 14, 3, 1);
      } else {
        ctx.fillRect(4, 12, 3, 2);
        ctx.fillRect(9, 12, 3, 3);
        ctx.fillStyle = BOOTS;
        ctx.fillRect(4, 13, 3, 1);
        ctx.fillRect(9, 15, 3, 1);
      }
    }

    // ---- Trench coat (tronco) ----
    ctx.fillStyle = COAT;
    ctx.fillRect(3, 8, 10, 5);
    ctx.fillStyle = COAT_DARK;
    ctx.fillRect(3, 12, 10, 1);
    ctx.fillRect(7, 8, 2, 5);
    if (view !== "right") {
      ctx.fillRect(3, 8, 2, 2);
      ctx.fillRect(11, 8, 2, 2);
    }

    // Braços.
    ctx.fillStyle = COAT;
    if (view !== "right") {
      ctx.fillRect(2, 9, 1, 3);
      ctx.fillRect(13, 9, 1, 3);
      ctx.fillStyle = SKIN;
      ctx.fillRect(2, 12, 1, 1);
      ctx.fillRect(13, 12, 1, 1);
    } else {
      ctx.fillRect(2, 9, 1, 3);
      ctx.fillStyle = SKIN;
      ctx.fillRect(2, 12, 1, 1);
    }

    // ---- Cabeça ----
    ctx.fillStyle = SKIN;
    ctx.fillRect(4, 3, 8, 5);

    // Cabelo ruivo (bob).
    ctx.fillStyle = HAIR;
    if (view === "up") {
      ctx.fillRect(4, 3, 8, 5);
      ctx.fillRect(3, 4, 1, 3);
      ctx.fillRect(12, 4, 1, 3);
    } else if (view === "down") {
      ctx.fillRect(4, 3, 8, 1);
      ctx.fillRect(4, 4, 1, 4);
      ctx.fillRect(11, 4, 1, 4);
    } else {
      ctx.fillRect(4, 3, 5, 5);
      ctx.fillRect(3, 4, 1, 3);
    }

    // Fedora (chapéu de detetive cáqui).
    ctx.fillStyle = FEDORA;
    if (view === "up") {
      ctx.fillRect(4, 0, 8, 2);
      ctx.fillRect(2, 2, 12, 1);
    } else if (view === "down") {
      ctx.fillRect(4, 0, 8, 2);
      ctx.fillRect(2, 2, 12, 1);
    } else {
      ctx.fillRect(4, 0, 7, 2);
      ctx.fillRect(2, 2, 12, 1);
    }
    ctx.fillStyle = BAND;
    ctx.fillRect(4, 1, 8, 1);
    ctx.fillStyle = FEDORA_DARK;
    ctx.fillRect(4, 0, 8, 1);

    // Olhos (só frente e perfil).
    if (view !== "up") {
      ctx.fillStyle = "#1a1a1a";
      if (view === "down") {
        ctx.fillRect(6, 5, 1, 1);
        ctx.fillRect(9, 5, 1, 1);
      } else {
        ctx.fillRect(9, 5, 1, 1);
      }
    }

    // Lupa (lente de aumento).
    if (view !== "up") {
      const gx = 13;
      ctx.fillStyle = "#8a7a3a";
      ctx.fillRect(gx, 12, 1, 2);
      ctx.fillStyle = GLASS;
      ctx.fillRect(gx, 10, 2, 2);
      ctx.fillStyle = "#fff";
      ctx.fillRect(gx, 10, 1, 1);
    }

    ctx.restore();
  }

  // ========================================================================
  // Balão de fala temático de detetive: bolha limpa com "?" ou "✓".
  // ========================================================================
  function drawSpeechIcon(x: number, y: number, resolved: boolean): void {
    x = Math.round(x);
    y = Math.round(y);
    const border = resolved ? "#2a7a3a" : "#b08020";
    const icon = resolved ? "#2a9d5a" : "#8a6010";

    ctx.fillStyle = "#fff";
    ctx.fillRect(x + 1, y, 10, 8);
    ctx.fillRect(x, y + 1, 12, 6);
    ctx.fillRect(x + 4, y + 8, 2, 2);
    ctx.fillRect(x + 5, y + 10, 1, 1);

    ctx.fillStyle = border;
    ctx.fillRect(x + 1, y, 10, 1);
    ctx.fillRect(x + 1, y + 7, 10, 1);
    ctx.fillRect(x, y + 1, 1, 6);
    ctx.fillRect(x + 11, y + 1, 1, 6);
    ctx.fillRect(x + 4, y + 8, 1, 1);
    ctx.fillRect(x + 6, y + 8, 1, 1);
    ctx.fillRect(x + 5, y + 9, 1, 1);

    ctx.fillStyle = icon;
    if (resolved) {
      ctx.fillRect(x + 7, y + 2, 1, 1);
      ctx.fillRect(x + 6, y + 3, 1, 1);
      ctx.fillRect(x + 5, y + 4, 1, 1);
      ctx.fillRect(x + 4, y + 5, 1, 1);
      ctx.fillRect(x + 3, y + 4, 1, 1);
      ctx.fillRect(x + 2, y + 3, 1, 1);
    } else {
      ctx.fillRect(x + 3, y + 1, 4, 1);
      ctx.fillRect(x + 2, y + 2, 1, 1);
      ctx.fillRect(x + 7, y + 2, 1, 1);
      ctx.fillRect(x + 7, y + 3, 1, 1);
      ctx.fillRect(x + 6, y + 4, 1, 1);
      ctx.fillRect(x + 5, y + 5, 1, 1);
      ctx.fillRect(x + 5, y + 7, 1, 1);
    }
  }

  // ========================================================================
  // Render principal: fundo móvel → chão → borda → props+personagens
  // (y-sort) → balões → atmosfera. Props e personagens são ordenados por Y
  // para profundidade correta (menor y = atrás = desenhado primeiro).
  // ========================================================================
  function render(solved: Set<number>): void {
    frameCount++;
    const pal = activeScenario.palette;

    // Fundo em movimento (apenas Metrô — desenhado atrás de tudo).
    activeScenario.movingBackground?.draw(frameCount);

    activeScenario.drawGround(pal);
    activeScenario.drawBorder(pal);

    // ---- Props + personagens coletados para y-sort (profundidade) ----
    interface Drawable {
      y: number;
      draw: () => void;
    }
    const drawables: Drawable[] = [];
    const speechIcons: Array<{ x: number; y: number; resolved: boolean }> = [];

    // Props do cenário ativo — entram no y-sort junto com os personagens.
    for (const p of activeScenario.props) {
      const prop = p;
      drawables.push({
        y: activeScenario.propBaseY(prop),
        draw: () => activeScenario.drawProp(prop),
      });
    }

    // NPCs (pares discutindo): dois personagens modernos virados um ao outro.
    npcs.forEach((n, i) => {
      const bob = Math.floor((frameCount + i * 7) / 24) % 2 === 0 ? 0 : -1;
      const leftOutfit = OUTFITS[i % OUTFITS.length];
      const rightOutfit = OUTFITS[(i + 1) % OUTFITS.length];
      drawables.push({
        y: n.y + 15,
        draw: () => drawModernNPC(n.x - 14, n.y, leftOutfit, true, bob),
      });
      drawables.push({
        y: n.y + 15,
        draw: () => drawModernNPC(n.x + 2, n.y, rightOutfit, false, bob),
      });
      speechIcons.push({ x: n.x, y: n.y - 12, resolved: solved.has(n.pair) });
    });

    // Herói (detetive).
    drawables.push({ y: player.y + 15, draw: () => drawHeroine() });

    // Ordena por y (menor y primeiro = desenhado atrás).
    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) {
      d.draw();
    }

    // Balões de fala POR ÚLTIMO — sempre visíveis sobre os personagens.
    for (const s of speechIcons) {
      drawSpeechIcon(s.x, s.y, s.resolved);
    }

    // Atmosfera (luz + vinheta) por cima de tudo.
    activeScenario.drawAtmosphere();
  }

  return { canvas, setLevel, update, render, nearestInteractable };
}
