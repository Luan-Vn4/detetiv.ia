// ============================================================================
// Overworld estilo Pokémon/GBA: o herói anda por um espaço fechado (um trecho
// da cidade) onde pares de estranhos discutem se uma imagem é IA ou não.
// Renderizado num <canvas> em resolução base do GBA (240x160) e escalado por
// CSS com pixelação. Cada FASE troca a paleta = "outra parte da cidade".
//
// NPCs, herói e props modernos são desenhados proceduralmente com primitivas
// de canvas (arte original CC0 do projeto) — sem dependência de spritesheets
// medievais. Mantém o estilo chibi pixel-art do Minish Cap (paleta quente,
// proporções ~50% chibi, folhagem fofa, tipografia pixelada).
// ============================================================================

import { getAsset, hasAsset, preloadAssets } from "../assets";
import { CONFIG } from "../config";
import type { Challenge } from "../types";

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

interface NPCSpot {
  pair: number;
  x: number;
  y: number;
}

// Posições fixas (em coordenadas base) para até 8 pares, bem espalhadas.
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
// Paletas de grama por fase — banda quente (amarelo-esverdeado → esmeralda →
// outono), conforme decisão de pesquisa travada. NUNCA azul/roxo/rosa.
// ============================================================================
const LEVEL_PALETTES = [
  { grass: "#a8d460", grass2: "#8ec44a", path: "#d8c890", tint: "#e8f0c0" },
  { grass: "#6fb84a", grass2: "#528a32", path: "#cdb87a", tint: "#c0e8a0" },
  { grass: "#d4b860", grass2: "#c2983c", path: "#d8c068", tint: "#f0e0a0" },
  { grass: "#a8b050", grass2: "#8a9038", path: "#c4a868", tint: "#e0e0a0" },
  { grass: "#d4a850", grass2: "#b88838", path: "#d8c098", tint: "#f0d8a0" },
  { grass: "#5a9e3e", grass2: "#3e7828", path: "#b8a068", tint: "#a0d880" },
] as const;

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

// ============================================================================
// Props modernos posicionados no overworld — reduzem espaço vazio e dão
// contexto urbano contemporâneo. Arte original CC0 (canvas primitives).
// ============================================================================
type PropKind =
  | "streetlight"
  | "bench"
  | "trashcan"
  | "pottedplant"
  | "bike"
  | "sign"
  | "hydrant"
  | "phonebooth";

interface PropPlacement {
  kind: PropKind;
  x: number;
  y: number;
}

// ============================================================================
// Retângulo sólido para colisão AABB (axis-aligned bounding box).
// Cada entrada define uma caixa intransponível {x, y, w, h} em coords base.
// ============================================================================
interface SolidRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Footprint de colisão por tipo de prop (menor que o sprite visual = justo).
// Valores em px na base 16. Aplicado via offset (x, y) sobre a posição do prop.
function propFootprint(kind: PropKind): { x: number; y: number; w: number; h: number } {
  switch (kind) {
    case "streetlight":
      return { x: 2, y: 6, w: 4, h: 8 };
    case "bench":
      return { x: 0, y: 2, w: 14, h: 5 };
    case "trashcan":
      return { x: 0, y: 0, w: 6, h: 8 };
    case "pottedplant":
      return { x: 1, y: 6, w: 6, h: 4 };
    case "bike":
      return { x: 0, y: 2, w: 12, h: 4 };
    case "sign":
      return { x: 1, y: 2, w: 2, h: 10 };
    case "hydrant":
      return { x: 0, y: 1, w: 5, h: 6 };
    case "phonebooth":
      return { x: 0, y: 0, w: 8, h: 14 };
  }
}

// Props urbanos posicionados logicamente nas bordas do caminho (calçadas)
// ou na grama adjacente — nunca sobre o caminho nem sobre árvores/NPCs.
//
// Layout do caminho (cruz): vertical x∈[112,128]; horizontal y∈[64,96].
// Zonas de árvore (cantos): x∈[0,48]∪[192,240] E y∈[0,76].
// Cada prop fica a ~2-8px da borda do caminho, do lado da grama.
const PROPS: readonly PropPlacement[] = [
  // Postes de luz flanqueando o caminho vertical (iluminação da calçada).
  { kind: "streetlight", x: 104, y: 16 },
  { kind: "streetlight", x: 130, y: 16 },
  { kind: "streetlight", x: 104, y: 104 },
  { kind: "streetlight", x: 130, y: 104 },
  // Vasos de planta na grama, perto do caminho vertical.
  { kind: "pottedplant", x: 96, y: 32 },
  { kind: "pottedplant", x: 138, y: 32 },
  // Bancos junto ao caminho horizontal (voltados para a passagem).
  { kind: "bench", x: 78, y: 56 },
  { kind: "bench", x: 148, y: 56 },
  { kind: "bench", x: 78, y: 97 },
  { kind: "bench", x: 156, y: 97 },
  // Lixeiras na calçada do caminho horizontal.
  { kind: "trashcan", x: 96, y: 56 },
  { kind: "trashcan", x: 138, y: 56 },
  // Hidrante na borda do caminho (lado esquerdo, abaixo).
  { kind: "hydrant", x: 96, y: 104 },
  // Placa de sinalização na calçada (lado direito, abaixo).
  { kind: "sign", x: 148, y: 100 },
  // Cabine telefônica na borda do caminho (lado direito, abaixo).
  { kind: "phonebooth", x: 138, y: 100 },
  // Bicicleta encostada na borda inferior, perto do caminho.
  { kind: "bike", x: 100, y: 138 },
];

/** Retorna a y da base do prop (ponto de contato com o chão) para ordenação de profundidade. */
function propBaseY(p: PropPlacement): number {
  switch (p.kind) {
    case "streetlight":
      return p.y + 14;
    case "bench":
      return p.y + 7;
    case "trashcan":
      return p.y + 8;
    case "pottedplant":
      return p.y + 10;
    case "bike":
      return p.y + 6;
    case "sign":
      return p.y + 12;
    case "hydrant":
      return p.y + 7;
    case "phonebooth":
      return p.y + 14;
  }
}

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

  const player = {
    x: W / 2,
    y: H / 2 + 10,
    facing: "down" as "down" | "up" | "left" | "right",
  };
  let moving = false;
  let walkTimer = 0;
  const HERO_STEP_FRAMES = 8;
  let npcs: NPCSpot[] = [];
  let level = 1;
  let frameCount = 0;

  const minX = 18,
    maxX = W - 26,
    minY = 30,
    maxY = H - 26;

  // ---- Mapa de colisão: retângulos sólidos (props + troncos de árvore) ----
  // Construído uma vez na criação do overworld (lista estática).
  const TREE_H = 76;
  const solids: SolidRect[] = [];
  for (const p of PROPS) {
    const fp = propFootprint(p.kind);
    solids.push({ x: p.x + fp.x, y: p.y + fp.y, w: fp.w, h: fp.h });
  }
  // Troncos das árvores (canto superior esq + dir) — copa é atravessável.
  solids.push({ x: 18, y: TREE_H - 10, w: 12, h: 8 });
  solids.push({ x: W - 30, y: TREE_H - 10, w: 12, h: 8 });

  // Caixa de colisão do herói (corpo, sem cabeça) — 8×6 px centrada nos pés.
  const HERO_BOX_W = 8;
  const HERO_BOX_H = 6;
  const HERO_OFFSET_X = -4; // relativo a player.x (centro do sprite)
  const HERO_OFFSET_Y = 8; // corpo começa abaixo da cabeça

  // Caixa de colisão dos NPCs — 10×6 px nos pés de cada personagem.
  const NPC_BOX_W = 10;
  const NPC_BOX_H = 6;
  const NPC_OFFSET_X = 3; // relativo ao canto esq do sprite de 16px
  const NPC_OFFSET_Y = 8; // corpo começa abaixo da cabeça

  /** Verifica colisão AABB entre a caixa do herói e qualquer retângulo sólido. */
  function collides(px: number, py: number): boolean {
    const bx = px + HERO_OFFSET_X;
    const by = py + HERO_OFFSET_Y;
    // Sólidos estáticos (props + troncos).
    for (const s of solids) {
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
    level = lvl;
    npcs = challenges.map((c, i) => ({ pair: c.pair, x: SPOTS[i].x, y: SPOTS[i].y }));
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
    // Eixo X — só move se a nova posição X não colidir com nada.
    const nx = Math.min(maxX, Math.max(minX, player.x + dx));
    if (!collides(nx, player.y)) {
      player.x = nx;
    }
    // Eixo Y — só move se a nova posição Y não colidir com nada.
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
    // Sombra do tronco (baixo).
    ctx.fillStyle = outfit.topShade;
    ctx.fillRect(3, 12, 10, 1);

    // Braços.
    ctx.fillStyle = outfit.top;
    ctx.fillRect(2, 9, 1, 3);
    ctx.fillRect(13, 9, 1, 3);
    // Mãos (pele).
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
        ctx.fillRect(11, 2, 3, 1); // aba do boné
        break;
      case "hood":
        ctx.fillRect(3, 1, 10, 4);
        ctx.fillRect(3, 5, 1, 1);
        ctx.fillRect(12, 5, 1, 1);
        break;
      case "bun":
        ctx.fillRect(7, 0, 2, 2); // coque
        ctx.fillRect(4, 1, 8, 2);
        ctx.fillRect(4, 3, 1, 1);
        ctx.fillRect(11, 3, 1, 1);
        break;
      case "ponytail":
        ctx.fillRect(4, 1, 8, 2);
        ctx.fillRect(11, 2, 2, 4); // rabo de cavalo lateral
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
          // Celular na mão (tela clara + borda escura).
          ctx.fillStyle = "#1a1a2a";
          ctx.fillRect(13, 10, 2, 3);
          ctx.fillStyle = "#5a8ad8";
          ctx.fillRect(13, 10, 2, 1);
          break;
        case "headphones":
          // Fone de ouvido (arco + conchas).
          ctx.fillStyle = "#2a2a3a";
          ctx.fillRect(5, 0, 6, 1); // arco
          ctx.fillRect(4, 1, 1, 2); // concha esq
          ctx.fillRect(11, 1, 1, 2); // concha dir
          break;
        case "backpack":
          // Mochila nas costas (alça visível).
          ctx.fillStyle = outfit.topShade;
          ctx.fillRect(2, 9, 2, 5);
          ctx.fillStyle = "#3a2a1a";
          ctx.fillRect(2, 8, 2, 1); // alça
          break;
        case "coffee":
          // Copo de café na mão.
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
    // Quadro: 0 = parado, 1 = pé esq avança, 2 = meio, 3 = pé dir avança.
    const frame = moving ? Math.floor(walkTimer / HERO_STEP_FRAMES) % 4 : 0;

    ctx.save();

    // Espelhar horizontalmente para a esquerda (reaproveita a vista direita).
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
    const HAIR = "#a8420a"; // ruivo acobreado (auburn)
    const COAT = "#c4a868";
    const COAT_DARK = "#a48848";
    const PANTS = "#3a2e1e";
    const BOOTS = "#2a1e0e";
    const SKIN = "#f0c9a0";
    const GLASS = "#d8c060";

    // ---- Pernas: ciclo de caminhada com alternância clara ----
    // 0 = parado, 1 = pé esq estende (avança), 2 = meio, 3 = pé dir estende.
    ctx.fillStyle = PANTS;
    if (view === "right") {
      // Vista lateral: pernas alternam para frente/trás.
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
      // Vista frontal/traseira: pernas alternam estendendo/recolhendo.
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
    ctx.fillRect(3, 12, 10, 1); // sombra inferior
    ctx.fillRect(7, 8, 2, 5); // costura central
    if (view !== "right") {
      ctx.fillRect(3, 8, 2, 2); // ombro esq
      ctx.fillRect(11, 8, 2, 2); // ombro dir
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
    // y=3 inclui a testa (preenche a faixa entre a aba do chapéu e o rosto).
    ctx.fillStyle = SKIN;
    ctx.fillRect(4, 3, 8, 5); // rosto + testa

    // Cabelo ruivo (bob) — visível nas laterais e costas.
    ctx.fillStyle = HAIR;
    if (view === "up") {
      // De costas: cabelo cobre toda a cabeça.
      ctx.fillRect(4, 3, 8, 5);
      ctx.fillRect(3, 4, 1, 3); // bob esq
      ctx.fillRect(12, 4, 1, 3); // bob dir
    } else if (view === "down") {
      // Frente: franja sob o chapéu + bob nas laterais.
      ctx.fillRect(4, 3, 8, 1); // franja
      ctx.fillRect(4, 4, 1, 4); // bob esq
      ctx.fillRect(11, 4, 1, 4); // bob dir
    } else {
      // Perfil: cabelo cobre a nuca (atrás).
      ctx.fillRect(4, 3, 5, 5);
      ctx.fillRect(3, 4, 1, 3); // nuca
    }

    // Fedora (chapéu de detetive cáqui).
    ctx.fillStyle = FEDORA;
    if (view === "up") {
      // De costas: copa arredondada + aba larga.
      ctx.fillRect(4, 0, 8, 2); // copa
      ctx.fillRect(2, 2, 12, 1); // aba
    } else if (view === "down") {
      ctx.fillRect(4, 0, 8, 2); // copa
      ctx.fillRect(2, 2, 12, 1); // aba
    } else {
      // Perfil: copa + aba estende para a frente.
      ctx.fillRect(4, 0, 7, 2); // copa
      ctx.fillRect(2, 2, 12, 1); // aba larga
    }
    // Fita do chapéu (faixa escura).
    ctx.fillStyle = BAND;
    ctx.fillRect(4, 1, 8, 1);
    // Sombra da copa (profundidade).
    ctx.fillStyle = FEDORA_DARK;
    ctx.fillRect(4, 0, 8, 1);

    // Olhos (só frente e perfil — não visível de costas).
    if (view !== "up") {
      ctx.fillStyle = "#1a1a1a";
      if (view === "down") {
        ctx.fillRect(6, 5, 1, 1);
        ctx.fillRect(9, 5, 1, 1);
      } else {
        // Perfil: olho único voltado para a frente.
        ctx.fillRect(9, 5, 1, 1);
      }
    }

    // Lupa (lente de aumento) — na mão direita quando visível.
    if (view !== "up") {
      const gx = view === "right" ? 13 : 13;
      ctx.fillStyle = "#8a7a3a";
      ctx.fillRect(gx, 12, 1, 2); // cabo
      ctx.fillStyle = GLASS;
      ctx.fillRect(gx, 10, 2, 2); // lente
      ctx.fillStyle = "#fff";
      ctx.fillRect(gx, 10, 1, 1); // brilho
    }

    ctx.restore();
  }

  // ========================================================================
  // Props modernos — desenhados com primitivas de canvas. Arte original CC0.
  // ========================================================================
  function drawPropShadow(x: number, y: number, w: number): void {
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = "#1a2a14";
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y, w / 2, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawStreetlight(x: number, y: number): void {
    drawPropShadow(x, y + 14, 6);
    // Poste.
    ctx.fillStyle = "#3a3a4a";
    ctx.fillRect(x + 2, y + 2, 2, 12);
    // Base.
    ctx.fillStyle = "#2a2a3a";
    ctx.fillRect(x + 1, y + 13, 4, 1);
    // Cabeça da luminária.
    ctx.fillStyle = "#2a2a3a";
    ctx.fillRect(x, y, 6, 3);
    // Luz (brilho quente).
    ctx.fillStyle = "#f0d860";
    ctx.fillRect(x + 1, y + 1, 4, 1);
    // Halo sutil.
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = "#f0d860";
    ctx.beginPath();
    ctx.arc(x + 3, y + 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawBench(x: number, y: number): void {
    drawPropShadow(x, y + 6, 14);
    // Assento.
    ctx.fillStyle = "#7a5a3a";
    ctx.fillRect(x, y + 2, 14, 2);
    // Encosto.
    ctx.fillStyle = "#5a3e2a";
    ctx.fillRect(x, y, 14, 2);
    // Pernas.
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(x + 1, y + 4, 1, 3);
    ctx.fillRect(x + 12, y + 4, 1, 3);
    // Assento claro (highlight).
    ctx.fillStyle = "#9a7a4a";
    ctx.fillRect(x, y + 2, 14, 1);
  }

  function drawTrashcan(x: number, y: number): void {
    drawPropShadow(x, y + 8, 6);
    // Corpo.
    ctx.fillStyle = "#4a5a4a";
    ctx.fillRect(x, y, 6, 8);
    // Tampa.
    ctx.fillStyle = "#3a4a3a";
    ctx.fillRect(x - 1, y - 1, 8, 2);
    // Listras (reciclagem).
    ctx.fillStyle = "#6a8a4a";
    ctx.fillRect(x + 1, y + 3, 4, 1);
    ctx.fillRect(x + 1, y + 5, 4, 1);
    // Highlight.
    ctx.fillStyle = "#5a6a5a";
    ctx.fillRect(x, y + 1, 1, 6);
  }

  function drawPottedPlant(x: number, y: number): void {
    drawPropShadow(x, y + 10, 8);
    // Vaso.
    ctx.fillStyle = "#a85838";
    ctx.fillRect(x + 1, y + 6, 6, 4);
    ctx.fillStyle = "#8a4828";
    ctx.fillRect(x + 1, y + 9, 6, 1);
    // Folhagem (puffy — estilo Minish Cap).
    ctx.fillStyle = "#4a8a3a";
    ctx.beginPath();
    ctx.arc(x + 4, y + 4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5a9a4a";
    ctx.beginPath();
    ctx.arc(x + 3, y + 3, 2, 0, Math.PI * 2);
    ctx.fill();
    // Highlight.
    ctx.fillStyle = "#7aba5a";
    ctx.fillRect(x + 2, y + 2, 1, 1);
  }

  function drawBike(x: number, y: number): void {
    drawPropShadow(x, y + 6, 12);
    // Rodas.
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.arc(x + 2, y + 4, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 10, y + 4, 2, 0, Math.PI * 2);
    ctx.fill();
    // Arco das rodas.
    ctx.fillStyle = "#3a3a3a";
    ctx.fillRect(x + 2, y + 4, 1, 1);
    ctx.fillRect(x + 10, y + 4, 1, 1);
    // Quadro.
    ctx.fillStyle = "#c0392b";
    // (vermelho permitido em props, só não no herói)
    ctx.fillRect(x + 3, y + 2, 6, 1);
    ctx.fillRect(x + 4, y + 1, 4, 1);
    ctx.fillRect(x + 2, y + 3, 1, 2);
    ctx.fillRect(x + 10, y + 3, 1, 2);
    // Guidão.
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(x + 9, y, 2, 1);
    // Banco.
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(x + 5, y + 1, 2, 1);
  }

  function drawSign(x: number, y: number): void {
    drawPropShadow(x, y + 12, 4);
    // Poste.
    ctx.fillStyle = "#5a5a5a";
    ctx.fillRect(x + 1, y + 2, 2, 10);
    // Placa.
    ctx.fillStyle = "#3a6ea5";
    ctx.fillRect(x - 1, y, 6, 4);
    ctx.fillStyle = "#2a5278";
    ctx.fillRect(x - 1, y + 3, 6, 1);
    // Texto/símbolo.
    ctx.fillStyle = "#fff";
    ctx.fillRect(x, y + 1, 4, 1);
    ctx.fillRect(x + 1, y + 2, 2, 1);
  }

  function drawHydrant(x: number, y: number): void {
    drawPropShadow(x, y + 7, 5);
    // Base.
    ctx.fillStyle = "#8a2a1a";
    ctx.fillRect(x, y + 5, 5, 2);
    // Corpo.
    ctx.fillStyle = "#c0392b";
    ctx.fillRect(x + 1, y + 1, 3, 5);
    // Topo (cúpula).
    ctx.fillStyle = "#a02a1a";
    ctx.fillRect(x + 1, y, 3, 1);
    // Highlight.
    ctx.fillStyle = "#e0584a";
    ctx.fillRect(x + 1, y + 1, 1, 4);
    // Lateral (saída).
    ctx.fillStyle = "#8a2a1a";
    ctx.fillRect(x + 4, y + 3, 1, 2);
  }

  function drawPhoneBooth(x: number, y: number): void {
    drawPropShadow(x, y + 14, 8);
    // Estrutura.
    ctx.fillStyle = "#2a4a6a";
    ctx.fillRect(x, y, 8, 14);
    // Telhado.
    ctx.fillStyle = "#1a3a5a";
    ctx.fillRect(x - 1, y, 10, 2);
    // Janelas (vidro).
    ctx.fillStyle = "#a8c8e8";
    ctx.fillRect(x + 1, y + 3, 6, 6);
    // Divisórias das janelas.
    ctx.fillStyle = "#1a3a5a";
    ctx.fillRect(x + 3, y + 3, 1, 6);
    ctx.fillRect(x + 1, y + 6, 6, 1);
    // Porta.
    ctx.fillStyle = "#1a3a5a";
    ctx.fillRect(x + 2, y + 10, 4, 3);
    // Highlight.
    ctx.fillStyle = "#4a6a8a";
    ctx.fillRect(x, y + 2, 1, 11);
  }

  function drawProp(p: PropPlacement): void {
    switch (p.kind) {
      case "streetlight":
        drawStreetlight(p.x, p.y);
        break;
      case "bench":
        drawBench(p.x, p.y);
        break;
      case "trashcan":
        drawTrashcan(p.x, p.y);
        break;
      case "pottedplant":
        drawPottedPlant(p.x, p.y);
        break;
      case "bike":
        drawBike(p.x, p.y);
        break;
      case "sign":
        drawSign(p.x, p.y);
        break;
      case "hydrant":
        drawHydrant(p.x, p.y);
        break;
      case "phonebooth":
        drawPhoneBooth(p.x, p.y);
        break;
    }
  }

  // ========================================================================
  // Árvore (props_nature.png, CC0) com sombra melhorada.
  // Clipa o desenho para NÃO pintar sobre o caminho (cruz central):
  // path horizontal y∈[H/2-8, H/2+8]; path vertical x∈[W/2-8, W/2+8].
  // A árvore é desenhada apenas nas regiões de grama (fora do caminho).
  // ========================================================================
  function drawTree(img: HTMLImageElement, dx: number, dy: number, w: number, h: number): void {
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = "#1a2a14";
    ctx.beginPath();
    ctx.ellipse(dx + w / 2, dy + h - 2, w / 2 - 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Clipa: desenha a árvore em fatias que evitam o caminho horizontal.
    const pathYMin = H / 2 - 8;
    const pathYMax = H / 2 + 8;
    const pathXMin = W / 2 - 8;
    const pathXMax = W / 2 + 8;

    // Fatia de cima (y=0 até pathYMin) — sempre grama.
    if (dy < pathYMin) {
      const sliceH = Math.min(h, pathYMin - dy);
      ctx.drawImage(img, 0, 0, w, sliceH, dx, dy, w, sliceH);
    }
    // Fatia de baixo (pathYMax até dy+h) — grama após o caminho.
    if (dy + h > pathYMax) {
      const srcY = pathYMax - dy;
      const sliceY = Math.max(0, srcY);
      const sliceH = h - sliceY;
      if (sliceH > 0) {
        ctx.drawImage(img, 0, sliceY, w, sliceH, dx, dy + sliceY, w, sliceH);
      }
    }
    // Se a árvore se sobrepõe ao caminho vertical (x dentro da faixa),
    // as fatias acima já cobrem a parte da grama; a área do caminho fica
    // intencionalmente sem pintar (o chão/drawGround já desenhou o caminho).
    void pathXMin;
    void pathXMax;
    ctx.restore();
  }

  // ========================================================================
  // Balão de fala temático de detetive: bolha limpa com "?" (investigar) ou
  // "✓" (resolvido). Prioriza legibilidade a 16px — ícones em pixel art
  // bold, borda colorida, fundo branco. Arte original CC0.
  // ========================================================================
  function drawSpeechIcon(x: number, y: number, resolved: boolean): void {
    x = Math.round(x);
    y = Math.round(y);
    const border = resolved ? "#2a7a3a" : "#b08020";
    const icon = resolved ? "#2a9d5a" : "#8a6010";

    // Balão: retângulo arredondado branco + cauda apontando para baixo.
    ctx.fillStyle = "#fff";
    ctx.fillRect(x + 1, y, 10, 8); // corpo
    ctx.fillRect(x, y + 1, 12, 6); // bordas arredondadas
    ctx.fillRect(x + 4, y + 8, 2, 2); // cauda
    ctx.fillRect(x + 5, y + 10, 1, 1); // ponta da cauda

    // Borda colorida (1px ao redor).
    ctx.fillStyle = border;
    ctx.fillRect(x + 1, y, 10, 1); // topo
    ctx.fillRect(x + 1, y + 7, 10, 1); // base
    ctx.fillRect(x, y + 1, 1, 6); // esq
    ctx.fillRect(x + 11, y + 1, 1, 6); // dir
    ctx.fillRect(x + 4, y + 8, 1, 1); // cauda esq
    ctx.fillRect(x + 6, y + 8, 1, 1); // cauda dir
    ctx.fillRect(x + 5, y + 9, 1, 1); // cauda ponta

    // Ícone em pixel art bold dentro do balão.
    ctx.fillStyle = icon;
    if (resolved) {
      // "✓" — visto (5px largo, 4px alto, centralizado).
      ctx.fillRect(x + 7, y + 2, 1, 1);
      ctx.fillRect(x + 6, y + 3, 1, 1);
      ctx.fillRect(x + 5, y + 4, 1, 1);
      ctx.fillRect(x + 4, y + 5, 1, 1);
      ctx.fillRect(x + 3, y + 4, 1, 1);
      ctx.fillRect(x + 2, y + 3, 1, 1);
    } else {
      // "?" — ponto de interrogação (5px largo, 6px alto, centralizado).
      ctx.fillRect(x + 3, y + 1, 4, 1); // topo
      ctx.fillRect(x + 2, y + 2, 1, 1); // esq topo
      ctx.fillRect(x + 7, y + 2, 1, 1); // dir topo
      ctx.fillRect(x + 7, y + 3, 1, 1); // dir meio
      ctx.fillRect(x + 6, y + 4, 1, 1); // curva
      ctx.fillRect(x + 5, y + 5, 1, 1); // centro
      ctx.fillRect(x + 5, y + 7, 1, 1); // ponto
    }
  }

  // ========================================================================
  // Borda-viva: hedge com profundidade (base escura + folhagem fofa +
  // highlights). Substitui a faixa verde plana que parecia corte de câmera.
  // ========================================================================
  function drawBorder(pal: { grass: string; grass2: string }): void {
    const dark = "#2a4a1a";
    const mid = pal.grass2;
    const light = pal.grass;

    // Base escura (terra/sombra da borda-viva).
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, W, 12);
    ctx.fillRect(0, H - 10, W, 10);
    ctx.fillRect(0, 0, 10, H);
    ctx.fillRect(W - 10, 0, 10, H);

    // Folhagem fofa (bumps arredondados) — estilo Minish Cap.
    ctx.fillStyle = mid;
    const drawBumps = (bx: number, by: number, horizontal: boolean) => {
      const len = horizontal ? W : H;
      for (let i = 0; i < len; i += 6) {
        const r = 4;
        ctx.beginPath();
        if (horizontal) {
          ctx.arc(i + 3, by + 4, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.arc(bx + 4, i + 3, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    drawBumps(0, 0, true);
    drawBumps(0, H - 8, true);
    drawBumps(0, 0, false);
    drawBumps(W - 8, 0, false);

    // Highlights (top-left de cada bump) — profundidade.
    ctx.fillStyle = light;
    const drawHighlights = (bx: number, by: number, horizontal: boolean) => {
      const len = horizontal ? W : H;
      for (let i = 0; i < len; i += 6) {
        if (horizontal) {
          ctx.fillRect(i + 2, by + 1, 2, 1);
        } else {
          ctx.fillRect(bx + 1, i + 2, 1, 2);
        }
      }
    };
    drawHighlights(0, 0, true);
    drawHighlights(0, H - 8, true);
    drawHighlights(0, 0, false);
    drawHighlights(W - 8, 0, false);
  }

  // ========================================================================
  // Atmosfera: luz quente do topo + vinheta sutil. Não distrai do jogo.
  // ========================================================================
  function drawAtmosphere(): void {
    // Luz quente descendente (sol filtrando).
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "rgba(255, 240, 180, 0.12)");
    grad.addColorStop(0.5, "rgba(255, 240, 180, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Vinheta (cantos levemente escurecidos).
    const vgrad = ctx.createRadialGradient(W / 2, H / 2, H / 3, W / 2, H / 2, H);
    vgrad.addColorStop(0, "rgba(0, 0, 0, 0)");
    vgrad.addColorStop(1, "rgba(20, 10, 0, 0.18)");
    ctx.fillStyle = vgrad;
    ctx.fillRect(0, 0, W, H);
  }

  // ========================================================================
  // Chão: grama com textura + caminho contínuo (cruz) com bordas suaves.
  // O caminho é desenhado como uma FORMA UNIFICADA (não tiles soltos) com
  // transição suave grama→caminho (FR-003 / research §7: sem seams duros),
  // meio-fio escuro, highlight interno e textura de pedrinhas/rachaduras.
  // ========================================================================
  function drawGround(pal: { grass: string; grass2: string; path: string; tint: string }): void {
    const pathXMin = W / 2 - 8;
    const pathXMax = W / 2 + 8;
    const pathYMin = H / 2 - 8;
    const pathYMax = H / 2 + 8;

    // ---- 1. Grama base (todos os tiles, sem distinction path/grass) ----
    if (hasAsset("tileset_ground")) {
      const tileset = getAsset("tileset_ground");
      const tileSize = 16;
      const cols = W / tileSize;
      const rows = H / tileSize;

      const deterministicHash = (x: number, y: number): number =>
        ((x * 374761393 + y * 668265263) ^ 1013904223) >>> 0;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const cellX = col * tileSize;
          const cellY = row * tileSize;
          const hash = deterministicHash(col, row);
          const tileCol = hash % 3; // cols 0-2 = grama (sempre grama)
          ctx.drawImage(
            tileset.sheetImage,
            tileCol * tileSize,
            0,
            tileSize,
            tileSize,
            cellX,
            cellY,
            tileSize,
            tileSize,
          );
          // Flores/pedrinhas esporádicas sobre a grama.
          if (hash % 7 === 0) {
            ctx.fillStyle = hash % 2 === 0 ? "#f0d860" : "#e87858";
            ctx.fillRect(cellX + (hash % 10), cellY + 4, 1, 1);
          }
        }
      }
    } else {
      // Fallback: cores sólidas enquanto o tileset carrega.
      ctx.fillStyle = pal.grass;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = pal.grass2;
      for (let gy = 0; gy < H; gy += 8) {
        for (let gx = ((gy / 8) % 2) * 8; gx < W; gx += 16) {
          ctx.fillRect(gx, gy, 3, 2);
        }
      }
    }

    // ---- 2. Caminho contínuo (forma de cruz unificada) ----
    // Desenhado como retângulos sobrepostos (cruz) — sem tiles individuais,
    // sem seams visíveis. O cruzamento é inerentemente contínuo.
    const pathMain = pal.path;
    const pathLight = pal.tint;
    const pathDark = "#9e8350";
    const pathMid = "#b8a068";

    // 2a. Transição suave (feather) — 2px de cor intermediária fora do caminho,
    //     misturando grama→caminho sem seam duro.
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = pathMid;
    ctx.fillRect(0, pathYMin - 2, W, 1); // cima do horizontal
    ctx.fillRect(0, pathYMax + 1, W, 1); // baixo do horizontal
    ctx.fillRect(pathXMin - 2, 0, 1, H); // esq do vertical
    ctx.fillRect(pathXMax + 1, 0, 1, H); // dir do vertical
    ctx.globalAlpha = 0.2;
    ctx.fillRect(0, pathYMin - 1, W, 1);
    ctx.fillRect(0, pathYMax, W, 1);
    ctx.fillRect(pathXMin - 1, 0, 1, H);
    ctx.fillRect(pathXMax, 0, 1, H);
    ctx.globalAlpha = 1;

    // 2b. Meio-fio (curb) — linha escura 1px na borda do caminho.
    ctx.fillStyle = pathDark;
    ctx.fillRect(0, pathYMin - 1, W, 1); // topo
    ctx.fillRect(0, pathYMax, W, 1); // base
    ctx.fillRect(pathXMin - 1, 0, 1, H); // esq
    ctx.fillRect(pathXMax, 0, 1, H); // dir

    // 2c. Preenchimento base do caminho (cruz contínua).
    ctx.fillStyle = pathMain;
    ctx.fillRect(0, pathYMin, W, 16); // horizontal (largura total)
    ctx.fillRect(pathXMin, 0, 16, H); // vertical (altura total)

    // 2d. Highlight interno — 1px claro na borda interna (profundidade).
    ctx.fillStyle = pathLight;
    ctx.fillRect(0, pathYMin, W, 1); // highlight topo
    ctx.fillRect(pathXMin, 0, 1, H); // highlight esq

    // 2e. Sombra interna — 1px escuro na borda interna oposta.
    ctx.fillStyle = pathMid;
    ctx.fillRect(0, pathYMax - 1, W, 1); // sombra base
    ctx.fillRect(pathXMax - 1, 0, 1, H); // sombra dir

    // ---- 3. Textura do caminho (pedrinhas e rachaduras determinísticas) ----
    // Variações sutis para não parecer uma faixa plana, mas mantendo leitura
    // de superfície contínua. Espalhadas sobre toda a área do caminho.
    const pathHash = (x: number, y: number): number =>
      ((x * 374761393 + y * 668265263) ^ 0x5bf03635) >>> 0;

    // Pedrinhas no caminho horizontal.
    for (let py = pathYMin + 1; py < pathYMax - 1; py += 3) {
      for (let px = 0; px < W; px += 3) {
        const h = pathHash(px, py);
        if (h % 4 === 0) {
          ctx.fillStyle = h % 2 === 0 ? pathDark : pathMid;
          ctx.fillRect(px + (h % 3), py, 1, 1);
        }
      }
    }
    // Pedrinhas no caminho vertical (evita redundância no cruzamento).
    for (let py = 0; py < H; py += 3) {
      if (py >= pathYMin && py < pathYMax) continue; // já coberto acima
      for (let px = pathXMin + 1; px < pathXMax - 1; px += 3) {
        const h = pathHash(px, py);
        if (h % 4 === 0) {
          ctx.fillStyle = h % 2 === 0 ? pathDark : pathMid;
          ctx.fillRect(px, py + (h % 3), 1, 1);
        }
      }
    }
    // Rachaduras ocasionais (linhas de 2-3px) — só no caminho.
    for (let py = pathYMin; py < pathYMax; py += 5) {
      for (let px = 0; px < W; px += 7) {
        const h = pathHash(px + 99, py + 7);
        if (h % 11 === 0) {
          ctx.fillStyle = pathDark;
          ctx.fillRect(px + (h % 5), py + 1, 2, 1);
        }
      }
    }
    for (let py = 0; py < H; py += 7) {
      if (py >= pathYMin && py < pathYMax) continue;
      for (let px = pathXMin; px < pathXMax; px += 5) {
        const h = pathHash(px + 7, py + 99);
        if (h % 11 === 0) {
          ctx.fillStyle = pathDark;
          ctx.fillRect(px + 1, py + (h % 5), 1, 2);
        }
      }
    }

    // ---- 4. Tinta sutil por nível (identidade do bairro) ----
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = pal.grass;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = pal.path;
    ctx.fillRect(pathXMin, 0, 16, H);
    ctx.fillRect(0, pathYMin, W, 16);
    ctx.restore();
  }

  // ========================================================================
  // Render principal: chão → borda → árvores → props+personagens (y-sort)
  // → balões → atmosfera. Props e personagens são ordenados por Y para
  // profundidade correta (menor y = atrás = desenhado primeiro).
  // ========================================================================
  function render(solved: Set<number>): void {
    frameCount++;
    const pal = LEVEL_PALETTES[(level - 1) % LEVEL_PALETTES.length];

    drawGround(pal);
    drawBorder(pal);

    // Árvores decorativas (cantos superiores — sempre atrás).
    if (hasAsset("props_nature")) {
      const tree = getAsset("props_nature").sheetImage;
      drawTree(tree, 0, 0, 48, 76);
      drawTree(tree, W - 48, 0, 48, 76);
    }

    // ---- Props + personagens coletados para y-sort (profundidade) ----
    // Cada entrada: { y, draw }. Ordenado por y asc (menor y = atrás).
    interface Drawable {
      y: number;
      draw: () => void;
    }
    const drawables: Drawable[] = [];
    const speechIcons: Array<{ x: number; y: number; resolved: boolean }> = [];

    // Props modernos — entram no y-sort junto com os personagens.
    // Usa a base (ponto de contato com o chão) como chave de ordenação.
    for (const p of PROPS) {
      const prop = p;
      drawables.push({ y: propBaseY(prop), draw: () => drawProp(prop) });
    }

    // NPCs (pares discutindo): dois personagens modernos virados um ao outro.
    npcs.forEach((n, i) => {
      const bob = Math.floor((frameCount + i * 7) / 24) % 2 === 0 ? 0 : -1;
      const leftOutfit = OUTFITS[i % OUTFITS.length];
      const rightOutfit = OUTFITS[(i + 1) % OUTFITS.length];
      // Esquerdo olha à direita (flip); direito olha à esquerda (direto).
      // Usa a base (pés) como chave — sombra/sapatos estão em y+15.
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

    // Herói (detetive) — ordena pela base (pés em y+15, mesma ref. dos props).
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
    drawAtmosphere();
  }

  return { canvas, setLevel, update, render, nearestInteractable };
}
