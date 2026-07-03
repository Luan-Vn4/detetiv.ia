// ============================================================================
// Cenário 1 — Praça (nível 1).
// Layout original do overworld: grama com tileset CC0, caminho em cruz com
// meio-fio e textura de pedrinhas, borda-viva (hedge) com árvores nos cantos,
// 8 props urbanos modernos. Atmosfera de luz quente de dia.
//
// Este módulo é a referência de padrão para todos os outros cenários:
// exporta uma factory que fecha sobre ctx/W/H e retorna um Scenario.
// ============================================================================

import { getAsset, hasAsset } from "../../assets";
import type { PropPlacement, Scenario, ScenarioPalette, SolidRect } from "./types";
import { drawPropShadow, drawWallSurface } from "./types";

// ============================================================================
// Paleta da Praça — grama amarelo-esverdeada, caminho areia, luz quente.
// ============================================================================
const PALETTE: ScenarioPalette = {
  ground: "#a8d460",
  groundAccent: "#8ec44a",
  path: "#d8c890",
  tint: "#e8f0c0",
};

// ============================================================================
// Tipos de props urbanos da Praça.
// ============================================================================
type SquarePropKind =
  | "streetlight"
  | "bench"
  | "trashcan"
  | "pottedplant"
  | "bike"
  | "sign"
  | "hydrant"
  | "phonebooth";

// Props posicionados nas bordas do caminho (calçadas) ou na grama adjacente.
// Layout do caminho (cruz): vertical x∈[112,128]; horizontal y∈[64,96].
// Zonas de árvore (cantos): x∈[0,48]∪[192,240] E y∈[0,76].
const PROPS: readonly PropPlacement[] = [
  { kind: "streetlight", x: 104, y: 16 },
  { kind: "streetlight", x: 130, y: 16 },
  { kind: "streetlight", x: 104, y: 104 },
  { kind: "streetlight", x: 130, y: 104 },
  { kind: "pottedplant", x: 96, y: 32 },
  { kind: "pottedplant", x: 138, y: 32 },
  { kind: "bench", x: 78, y: 56 },
  { kind: "bench", x: 148, y: 56 },
  { kind: "bench", x: 78, y: 97 },
  { kind: "bench", x: 156, y: 97 },
  { kind: "trashcan", x: 96, y: 56 },
  { kind: "trashcan", x: 138, y: 56 },
  { kind: "hydrant", x: 96, y: 104 },
  { kind: "sign", x: 148, y: 100 },
  { kind: "phonebooth", x: 138, y: 100 },
  { kind: "bike", x: 100, y: 138 },
];

const TREE_H = 76;

/** Factory do cenário Praça. Fecha sobre ctx/W/H. */
export function createSquare(ctx: CanvasRenderingContext2D, W: number, H: number): Scenario {
  // ---- Pegada de colisão por tipo de prop ----
  function propFootprint(kind: string): SolidRect {
    switch (kind as SquarePropKind) {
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
    return { x: 0, y: 0, w: 0, h: 0 };
  }

  function propBaseY(p: PropPlacement): number {
    switch (p.kind as SquarePropKind) {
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
    return p.y;
  }

  // ========================================================================
  // Desenho de props — primitivas de canvas. Arte original CC0.
  // ========================================================================
  function drawStreetlight(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 14, 6);
    ctx.fillStyle = "#3a3a4a";
    ctx.fillRect(x + 2, y + 2, 2, 12);
    ctx.fillStyle = "#2a2a3a";
    ctx.fillRect(x + 1, y + 13, 4, 1);
    ctx.fillStyle = "#2a2a3a";
    ctx.fillRect(x, y, 6, 3);
    ctx.fillStyle = "#f0d860";
    ctx.fillRect(x + 1, y + 1, 4, 1);
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = "#f0d860";
    ctx.beginPath();
    ctx.arc(x + 3, y + 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawBench(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 6, 14);
    ctx.fillStyle = "#7a5a3a";
    ctx.fillRect(x, y + 2, 14, 2);
    ctx.fillStyle = "#5a3e2a";
    ctx.fillRect(x, y, 14, 2);
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(x + 1, y + 4, 1, 3);
    ctx.fillRect(x + 12, y + 4, 1, 3);
    ctx.fillStyle = "#9a7a4a";
    ctx.fillRect(x, y + 2, 14, 1);
  }

  function drawTrashcan(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 8, 6);
    ctx.fillStyle = "#4a5a4a";
    ctx.fillRect(x, y, 6, 8);
    ctx.fillStyle = "#3a4a3a";
    ctx.fillRect(x - 1, y - 1, 8, 2);
    ctx.fillStyle = "#6a8a4a";
    ctx.fillRect(x + 1, y + 3, 4, 1);
    ctx.fillRect(x + 1, y + 5, 4, 1);
    ctx.fillStyle = "#5a6a5a";
    ctx.fillRect(x, y + 1, 1, 6);
  }

  function drawPottedPlant(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 10, 8);
    ctx.fillStyle = "#a85838";
    ctx.fillRect(x + 1, y + 6, 6, 4);
    ctx.fillStyle = "#8a4828";
    ctx.fillRect(x + 1, y + 9, 6, 1);
    ctx.fillStyle = "#4a8a3a";
    ctx.beginPath();
    ctx.arc(x + 4, y + 4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5a9a4a";
    ctx.beginPath();
    ctx.arc(x + 3, y + 3, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7aba5a";
    ctx.fillRect(x + 2, y + 2, 1, 1);
  }

  function drawBike(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 6, 12);
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.arc(x + 2, y + 4, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 10, y + 4, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3a3a3a";
    ctx.fillRect(x + 2, y + 4, 1, 1);
    ctx.fillRect(x + 10, y + 4, 1, 1);
    ctx.fillStyle = "#c0392b";
    ctx.fillRect(x + 3, y + 2, 6, 1);
    ctx.fillRect(x + 4, y + 1, 4, 1);
    ctx.fillRect(x + 2, y + 3, 1, 2);
    ctx.fillRect(x + 10, y + 3, 1, 2);
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(x + 9, y, 2, 1);
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(x + 5, y + 1, 2, 1);
  }

  function drawSign(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 12, 4);
    ctx.fillStyle = "#5a5a5a";
    ctx.fillRect(x + 1, y + 2, 2, 10);
    ctx.fillStyle = "#3a6ea5";
    ctx.fillRect(x - 1, y, 6, 4);
    ctx.fillStyle = "#2a5278";
    ctx.fillRect(x - 1, y + 3, 6, 1);
    ctx.fillStyle = "#fff";
    ctx.fillRect(x, y + 1, 4, 1);
    ctx.fillRect(x + 1, y + 2, 2, 1);
  }

  function drawHydrant(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 7, 5);
    ctx.fillStyle = "#8a2a1a";
    ctx.fillRect(x, y + 5, 5, 2);
    ctx.fillStyle = "#c0392b";
    ctx.fillRect(x + 1, y + 1, 3, 5);
    ctx.fillStyle = "#a02a1a";
    ctx.fillRect(x + 1, y, 3, 1);
    ctx.fillStyle = "#e0584a";
    ctx.fillRect(x + 1, y + 1, 1, 4);
    ctx.fillStyle = "#8a2a1a";
    ctx.fillRect(x + 4, y + 3, 1, 2);
  }

  function drawPhoneBooth(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 14, 8);
    ctx.fillStyle = "#2a4a6a";
    ctx.fillRect(x, y, 8, 14);
    ctx.fillStyle = "#1a3a5a";
    ctx.fillRect(x - 1, y, 10, 2);
    ctx.fillStyle = "#a8c8e8";
    ctx.fillRect(x + 1, y + 3, 6, 6);
    ctx.fillStyle = "#1a3a5a";
    ctx.fillRect(x + 3, y + 3, 1, 6);
    ctx.fillRect(x + 1, y + 6, 6, 1);
    ctx.fillStyle = "#1a3a5a";
    ctx.fillRect(x + 2, y + 10, 4, 3);
    ctx.fillStyle = "#4a6a8a";
    ctx.fillRect(x, y + 2, 1, 11);
  }

  function drawProp(p: PropPlacement): void {
    switch (p.kind as SquarePropKind) {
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
  // Árvore (props_nature.png, CC0) com sombra e clipagem no caminho.
  // ========================================================================
  function drawTree(img: HTMLImageElement, dx: number, dy: number, w: number, h: number): void {
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = "#1a2a14";
    ctx.beginPath();
    ctx.ellipse(dx + w / 2, dy + h - 2, w / 2 - 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    const pathYMin = H / 2 - 8;
    const pathYMax = H / 2 + 8;
    const pathXMin = W / 2 - 8;
    const pathXMax = W / 2 + 8;

    if (dy < pathYMin) {
      const sliceH = Math.min(h, pathYMin - dy);
      ctx.drawImage(img, 0, 0, w, sliceH, dx, dy, w, sliceH);
    }
    if (dy + h > pathYMax) {
      const srcY = pathYMax - dy;
      const sliceY = Math.max(0, srcY);
      const sliceH = h - sliceY;
      if (sliceH > 0) {
        ctx.drawImage(img, 0, sliceY, w, sliceH, dx, dy + sliceY, w, sliceH);
      }
    }
    void pathXMin;
    void pathXMax;
    ctx.restore();
  }

  // ========================================================================
  // Borda-viva: hedge com profundidade + árvores decorativas nos cantos.
  // ========================================================================
  function drawBorder(pal: ScenarioPalette): void {
    const dark = "#2a4a1a";
    const mid = pal.groundAccent;
    const light = pal.ground;

    // Base de parede arbustiva — separa o chão do fundo com sombra de junção.
    drawWallSurface(ctx, W, H, {
      topHeight: 14,
      sideWidth: 4,
      wallColor: dark,
      shadowColor: "#1a2a14",
      trimColor: "#1a3a12",
    });

    ctx.fillStyle = mid;
    const drawBumps = (bx: number, by: number, horizontal: boolean) => {
      const len = horizontal ? W : H;
      for (let i = 0; i < len; i += 6) {
        const r = horizontal ? 4 : 2;
        ctx.beginPath();
        if (horizontal) {
          ctx.arc(i + 3, by + 4, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.arc(bx + 2, i + 3, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    drawBumps(0, 0, true);
    drawBumps(0, H - 8, true);
    drawBumps(0, 0, false);
    drawBumps(W - 4, 0, false);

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
    drawHighlights(W - 4, 0, false);

    // Árvores decorativas nos cantos superiores (sempre atrás).
    if (hasAsset("props_nature")) {
      const tree = getAsset("props_nature").sheetImage;
      drawTree(tree, 0, 0, 48, TREE_H);
      drawTree(tree, W - 48, 0, 48, TREE_H);
    }
  }

  // ========================================================================
  // Atmosfera: luz quente do topo + vinheta sutil.
  // ========================================================================
  function drawAtmosphere(): void {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "rgba(255, 240, 180, 0.12)");
    grad.addColorStop(0.5, "rgba(255, 240, 180, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const vgrad = ctx.createRadialGradient(W / 2, H / 2, H / 3, W / 2, H / 2, H);
    vgrad.addColorStop(0, "rgba(0, 0, 0, 0)");
    vgrad.addColorStop(1, "rgba(20, 10, 0, 0.18)");
    ctx.fillStyle = vgrad;
    ctx.fillRect(0, 0, W, H);
  }

  // ========================================================================
  // Chão: grama com textura + caminho contínuo (cruz) com bordas suaves.
  // ========================================================================
  function drawGround(pal: ScenarioPalette): void {
    const pathXMin = W / 2 - 8;
    const pathXMax = W / 2 + 8;
    const pathYMin = H / 2 - 8;
    const pathYMax = H / 2 + 8;

    // ---- 1. Grama base ----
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
          const tileCol = hash % 3;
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
          if (hash % 7 === 0) {
            ctx.fillStyle = hash % 2 === 0 ? "#f0d860" : "#e87858";
            ctx.fillRect(cellX + (hash % 10), cellY + 4, 1, 1);
          }
        }
      }
    } else {
      ctx.fillStyle = pal.ground;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = pal.groundAccent;
      for (let gy = 0; gy < H; gy += 8) {
        for (let gx = ((gy / 8) % 2) * 8; gx < W; gx += 16) {
          ctx.fillRect(gx, gy, 3, 2);
        }
      }
    }

    // ---- 2. Caminho contínuo (cruz unificada) ----
    const pathMain = pal.path;
    const pathLight = pal.tint;
    const pathDark = "#9e8350";
    const pathMid = "#b8a068";

    ctx.globalAlpha = 0.35;
    ctx.fillStyle = pathMid;
    ctx.fillRect(0, pathYMin - 2, W, 1);
    ctx.fillRect(0, pathYMax + 1, W, 1);
    ctx.fillRect(pathXMin - 2, 0, 1, H);
    ctx.fillRect(pathXMax + 1, 0, 1, H);
    ctx.globalAlpha = 0.2;
    ctx.fillRect(0, pathYMin - 1, W, 1);
    ctx.fillRect(0, pathYMax, W, 1);
    ctx.fillRect(pathXMin - 1, 0, 1, H);
    ctx.fillRect(pathXMax, 0, 1, H);
    ctx.globalAlpha = 1;

    ctx.fillStyle = pathDark;
    ctx.fillRect(0, pathYMin - 1, W, 1);
    ctx.fillRect(0, pathYMax, W, 1);
    ctx.fillRect(pathXMin - 1, 0, 1, H);
    ctx.fillRect(pathXMax, 0, 1, H);

    ctx.fillStyle = pathMain;
    ctx.fillRect(0, pathYMin, W, 16);
    ctx.fillRect(pathXMin, 0, 16, H);

    ctx.fillStyle = pathLight;
    ctx.fillRect(0, pathYMin, W, 1);
    ctx.fillRect(pathXMin, 0, 1, H);

    ctx.fillStyle = pathMid;
    ctx.fillRect(0, pathYMax - 1, W, 1);
    ctx.fillRect(pathXMax - 1, 0, 1, H);

    // ---- 3. Textura do caminho (pedrinhas e rachaduras) ----
    const pathHash = (x: number, y: number): number =>
      ((x * 374761393 + y * 668265263) ^ 0x5bf03635) >>> 0;

    for (let py = pathYMin + 1; py < pathYMax - 1; py += 3) {
      for (let px = 0; px < W; px += 3) {
        const h = pathHash(px, py);
        if (h % 4 === 0) {
          ctx.fillStyle = h % 2 === 0 ? pathDark : pathMid;
          ctx.fillRect(px + (h % 3), py, 1, 1);
        }
      }
    }
    for (let py = 0; py < H; py += 3) {
      if (py >= pathYMin && py < pathYMax) continue;
      for (let px = pathXMin + 1; px < pathXMax - 1; px += 3) {
        const h = pathHash(px, py);
        if (h % 4 === 0) {
          ctx.fillStyle = h % 2 === 0 ? pathDark : pathMid;
          ctx.fillRect(px, py + (h % 3), 1, 1);
        }
      }
    }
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

    // ---- 4. Tinta sutil por nível ----
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = pal.ground;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = pal.path;
    ctx.fillRect(pathXMin, 0, 16, H);
    ctx.fillRect(0, pathYMin, W, 16);
    ctx.restore();
  }

  // ========================================================================
  // Lista de colisão: pegadas dos props + troncos das árvores.
  // ========================================================================
  function solids(): SolidRect[] {
    const result: SolidRect[] = [];
    result.push({ x: 0, y: 0, w: W, h: 14 });
    result.push({ x: 0, y: H - 14, w: W, h: 14 });
    result.push({ x: 0, y: 0, w: 4, h: H });
    result.push({ x: W - 4, y: 0, w: 4, h: H });
    for (const p of PROPS) {
      const fp = propFootprint(p.kind);
      result.push({ x: p.x + fp.x, y: p.y + fp.y, w: fp.w, h: fp.h });
    }
    result.push({ x: 18, y: TREE_H - 10, w: 12, h: 8 });
    result.push({ x: W - 30, y: TREE_H - 10, w: 12, h: 8 });
    return result;
  }

  return {
    level: 1,
    name: "Praça",
    palette: PALETTE,
    props: PROPS,
    propFootprint,
    propBaseY,
    drawProp,
    drawGround,
    drawBorder,
    drawAtmosphere,
    solids,
  };
}
