// ============================================================================
// Overworld estilo Pokémon/GBA: o herói anda por um espaço fechado (um trecho
// da cidade) onde pares de estranhos discutem se uma imagem é IA ou não.
// Renderizado num <canvas> em resolução base do GBA (240x160) e escalado por
// CSS com pixelação. Cada FASE troca a paleta = "outra parte da cidade".
// ============================================================================

import { CONFIG } from "../config";
import type { Challenge } from "../types";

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

// Paleta de grama por fase (pastéis diferentes = sensação de novo bairro).
const LEVEL_PALETTES = [
  { grass: "#a8d8a0", grass2: "#8cc888", path: "#e8d8a8" },
  { grass: "#bcd6e0", grass2: "#9ec2d2", path: "#e6d6b6" }, // bairro à beira d'água
  { grass: "#d8c6a0", grass2: "#c2ab84", path: "#cdbb8e" }, // outono / praça
  { grass: "#cbb8d8", grass2: "#b29ac6", path: "#e0d2a0" }, // distrito noturno pastel
  { grass: "#a8d8c8", grass2: "#88c8b2", path: "#e8d8a8" },
  { grass: "#e0b6b6", grass2: "#cf9a9a", path: "#e8d8a8" }, // centro saturado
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

  const player = { x: W / 2, y: H / 2 + 10, facing: "down" as "down" | "up" | "left" | "right" };
  let npcs: NPCSpot[] = [];
  let level = 1;

  // Limites caminháveis (deixa espaço pro HUD em cima e textbox embaixo).
  const minX = 18,
    maxX = W - 26,
    minY = 30,
    maxY = H - 26;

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
    player.x = Math.min(maxX, Math.max(minX, player.x + dx));
    player.y = Math.min(maxY, Math.max(minY, player.y + dy));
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

  // ---- desenho ----
  function drawTrainer(x: number, y: number, hat: string, body: string, face = "#f0c9a0"): void {
    x = Math.round(x);
    y = Math.round(y);
    ctx.fillStyle = body;
    ctx.fillRect(x + 2, y + 7, 8, 7); // corpo
    ctx.fillStyle = face;
    ctx.fillRect(x + 3, y + 3, 6, 5); // rosto
    ctx.fillStyle = hat;
    ctx.fillRect(x + 2, y, 8, 3); // chapéu/cabelo
    ctx.fillRect(x + 2, y + 2, 8, 1);
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(x + 3, y + 13, 2, 2);
    ctx.fillRect(x + 7, y + 13, 2, 2); // pés
  }

  function drawSpeechIcon(x: number, y: number, glyph: string, color: string): void {
    x = Math.round(x);
    y = Math.round(y);
    ctx.fillStyle = "#fff";
    ctx.fillRect(x, y, 12, 9);
    ctx.fillStyle = "#fff";
    ctx.fillRect(x + 3, y + 9, 3, 2);
    ctx.fillStyle = color;
    ctx.font = "7px monospace";
    ctx.textAlign = "center";
    ctx.fillText(glyph, x + 6, y + 7);
  }

  function render(solved: Set<number>): void {
    const pal = LEVEL_PALETTES[(level - 1) % LEVEL_PALETTES.length];
    // grama
    ctx.fillStyle = pal.grass;
    ctx.fillRect(0, 0, W, H);
    // tufos determinísticos (textura sutil, sem distrair)
    ctx.fillStyle = pal.grass2;
    for (let gy = 0; gy < H; gy += 8) {
      for (let gx = ((gy / 8) % 2) * 8; gx < W; gx += 16) {
        ctx.fillRect(gx, gy, 3, 2);
      }
    }
    // caminho em cruz (estilo praça)
    ctx.fillStyle = pal.path;
    ctx.fillRect(0, H / 2 - 8, W, 16);
    ctx.fillRect(W / 2 - 8, 0, 16, H);
    // borda de árvores
    ctx.fillStyle = "#5a7a4a";
    for (let i = 0; i < W; i += 12) {
      ctx.fillRect(i, 0, 11, 14);
      ctx.fillRect(i, H - 12, 11, 11);
    }
    for (let j = 0; j < H; j += 12) {
      ctx.fillRect(0, j, 12, 11);
      ctx.fillRect(W - 12, j, 11, 11);
    }
    ctx.fillStyle = "#6e9456";
    for (let i = 0; i < W; i += 12) {
      ctx.fillRect(i + 2, 1, 6, 5);
      ctx.fillRect(i + 2, H - 11, 6, 4);
    }

    // NPCs (pares discutindo): dois treinadores virados um pro outro + balão
    const palettes = [
      ["#c44", "#46c"],
      ["#4a4", "#a64"],
      ["#84c", "#cc4"],
      ["#c84", "#4ac"],
      ["#a44", "#449"],
      ["#494", "#c46"],
      ["#46a", "#ca4"],
      ["#a4c", "#4c8"],
    ];
    npcs.forEach((n, i) => {
      const [hatL, hatR] = palettes[i % palettes.length];
      drawTrainer(n.x - 7, n.y, hatL, "#cfcfd8");
      drawTrainer(n.x + 7, n.y, hatR, "#d8c8b0");
      if (solved.has(n.pair)) {
        drawSpeechIcon(n.x, n.y - 12, "✓", "#2a9d5a"); // par tranquilizado
      } else {
        drawSpeechIcon(n.x, n.y - 12, "!?", "#c0392b"); // discutindo
      }
    });

    // herói (boné vermelho)
    drawTrainer(player.x - 6, player.y, "#e86a6a", "#3a6ea5");
  }

  return { canvas, setLevel, update, render, nearestInteractable };
}
