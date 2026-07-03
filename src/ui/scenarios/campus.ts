// ============================================================================
// Cenário 5 — Campus Universitário (nível 5).
// Grama esmeralda profunda, calçada de tijolos em aparelho corrido,
// fachadas de prédios acadêmicos com hera, mobiliário campus e luz dourada
// de fim de tarde. Procedural, sem imagens externas.
// ============================================================================

import type { PropPlacement, Scenario, ScenarioPalette, SolidRect } from "./types";
import { drawPropShadow, drawWallSurface } from "./types";

// ============================================================================
// Paleta do Campus — verde esmeralda aquecido e tijolo avermelhado.
// ============================================================================
const PALETTE: ScenarioPalette = {
  ground: "#5a9e3e",
  groundAccent: "#3e7828",
  path: "#b86a3a",
  tint: "#a0d880",
};

// ============================================================================
// Tipos de props acadêmicas do Campus.
// ============================================================================
type CampusPropKind =
  | "bench"
  | "bikerack"
  | "bulletinboard"
  | "lamppost"
  | "statue"
  | "bookdrop"
  | "planterbox"
  | "flagpole";

// ============================================================================
// Props posicionados ao redor da calçada central.
// A estátua fica próxima ao centro (120,80), a 36px de distância dos SPOTS[4]
// e SPOTS[5], sem sobreposição.
// ============================================================================
const PROPS: readonly PropPlacement[] = [
  { kind: "bench", x: 14, y: 44 },
  { kind: "bikerack", x: 212, y: 44 },
  { kind: "bulletinboard", x: 14, y: 104 },
  { kind: "lamppost", x: 212, y: 104 },
  { kind: "statue", x: 120, y: 80 },
  { kind: "bookdrop", x: 20, y: 74 },
  { kind: "planterbox", x: 204, y: 74 },
  { kind: "flagpole", x: 36, y: 138 },
];

/** Factory do cenário Campus. Fecha sobre ctx/W/H. */
export function createCampus(ctx: CanvasRenderingContext2D, W: number, H: number): Scenario {
  const PATH_X_MIN = 112;
  const PATH_X_MAX = 128;
  const PATH_Y_MIN = 72;
  const PATH_Y_MAX = 88;

  // ---- Pegada de colisão por tipo de prop ----
  function propFootprint(kind: string): SolidRect {
    switch (kind as CampusPropKind) {
      case "bench":
        return { x: 0, y: 2, w: 14, h: 5 };
      case "bikerack":
        return { x: 0, y: 2, w: 14, h: 4 };
      case "bulletinboard":
        return { x: 1, y: 2, w: 8, h: 12 };
      case "lamppost":
        return { x: 2, y: 8, w: 4, h: 8 };
      case "statue":
        return { x: 2, y: 4, w: 4, h: 12 };
      case "bookdrop":
        return { x: 0, y: 2, w: 8, h: 10 };
      case "planterbox":
        return { x: 1, y: 4, w: 10, h: 4 };
      case "flagpole":
        return { x: 1, y: 10, w: 2, h: 6 };
    }
    return { x: 0, y: 0, w: 0, h: 0 };
  }

  function propBaseY(p: PropPlacement): number {
    switch (p.kind as CampusPropKind) {
      case "bench":
        return p.y + 7;
      case "bikerack":
        return p.y + 6;
      case "bulletinboard":
        return p.y + 14;
      case "lamppost":
        return p.y + 16;
      case "statue":
        return p.y + 16;
      case "bookdrop":
        return p.y + 12;
      case "planterbox":
        return p.y + 8;
      case "flagpole":
        return p.y + 16;
    }
    return p.y;
  }

  // ========================================================================
  // Desenho dos props — primitivas de canvas.
  // ========================================================================
  function drawBench(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 7, 14);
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

  function drawBikeRack(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 6, 14);
    ctx.fillStyle = "#5a6a7a";
    ctx.fillRect(x, y + 5, 14, 1);
    ctx.fillStyle = "#3a4a5a";
    ctx.fillRect(x + 2, y + 2, 1, 4);
    ctx.fillRect(x + 5, y + 2, 1, 4);
    ctx.fillRect(x + 8, y + 2, 1, 4);
    ctx.fillRect(x + 11, y + 2, 1, 4);
    ctx.strokeStyle = "#4a5a6a";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x + 3, y + 4, 2, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 11, y + 4, 2, Math.PI, 0);
    ctx.stroke();
  }

  function drawBulletinBoard(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 14, 10);
    ctx.fillStyle = "#7a5a3a";
    ctx.fillRect(x + 1, y + 2, 8, 10);
    ctx.fillStyle = "#5a3e22";
    ctx.fillRect(x, y + 2, 1, 10);
    ctx.fillRect(x + 9, y + 2, 1, 10);
    ctx.fillStyle = "#fff";
    ctx.fillRect(x + 2, y + 4, 3, 2);
    ctx.fillRect(x + 5, y + 7, 2, 2);
    ctx.fillRect(x + 3, y + 9, 2, 1);
    ctx.fillStyle = "#4a3a2a";
    ctx.fillRect(x + 4, y + 13, 2, 1);
  }

  function drawLampPost(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 16, 6);
    ctx.fillStyle = "#3a3a4a";
    ctx.fillRect(x + 2, y + 4, 2, 12);
    ctx.fillStyle = "#2a2a3a";
    ctx.fillRect(x + 1, y + 14, 4, 2);
    ctx.fillStyle = "#f8e8a0";
    ctx.fillRect(x + 1, y + 1, 4, 3);
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#f8e8a0";
    ctx.beginPath();
    ctx.arc(x + 3, y + 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawStatue(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 16, 8);
    ctx.fillStyle = "#8a8a8a";
    ctx.fillRect(x + 2, y + 4, 4, 12);
    ctx.fillStyle = "#9a9a9a";
    ctx.fillRect(x + 2, y, 4, 4);
    ctx.fillStyle = "#aaaaaa";
    ctx.fillRect(x + 3, y + 1, 2, 2);
    ctx.fillStyle = "#6a6a6a";
    ctx.fillRect(x + 1, y + 14, 6, 2);
  }

  function drawBookDrop(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 12, 8);
    ctx.fillStyle = "#2a5a8a";
    ctx.fillRect(x, y + 2, 8, 10);
    ctx.fillStyle = "#1a3a6a";
    ctx.fillRect(x - 1, y + 1, 10, 2);
    ctx.fillStyle = "#4a8aba";
    ctx.fillRect(x + 1, y + 4, 6, 1);
    ctx.fillRect(x + 2, y + 6, 4, 2);
    ctx.fillStyle = "#fff";
    ctx.fillRect(x + 2, y + 9, 4, 1);
  }

  function drawPlanterBox(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 8, 12);
    ctx.fillStyle = "#8a5a3a";
    ctx.fillRect(x + 1, y + 4, 10, 4);
    ctx.fillStyle = "#6a422a";
    ctx.fillRect(x + 1, y + 7, 10, 1);
    ctx.fillStyle = "#4a8a3a";
    ctx.beginPath();
    ctx.arc(x + 6, y + 4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5a9a4a";
    ctx.beginPath();
    ctx.arc(x + 5, y + 3, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFlagPole(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 16, 4);
    ctx.fillStyle = "#5a5a5a";
    ctx.fillRect(x + 1, y, 2, 16);
    ctx.fillStyle = "#2a6aa5";
    ctx.beginPath();
    ctx.moveTo(x + 3, y + 1);
    ctx.lineTo(x + 7, y + 3);
    ctx.lineTo(x + 3, y + 5);
    ctx.fill();
  }

  function drawProp(p: PropPlacement): void {
    switch (p.kind as CampusPropKind) {
      case "bench":
        drawBench(p.x, p.y);
        break;
      case "bikerack":
        drawBikeRack(p.x, p.y);
        break;
      case "bulletinboard":
        drawBulletinBoard(p.x, p.y);
        break;
      case "lamppost":
        drawLampPost(p.x, p.y);
        break;
      case "statue":
        drawStatue(p.x, p.y);
        break;
      case "bookdrop":
        drawBookDrop(p.x, p.y);
        break;
      case "planterbox":
        drawPlanterBox(p.x, p.y);
        break;
      case "flagpole":
        drawFlagPole(p.x, p.y);
        break;
    }
  }

  // ========================================================================
  // Borda — fachadas de prédios acadêmicos com hera.
  // ========================================================================
  function drawBorder(pal: ScenarioPalette): void {
    const wallMain = pal.path;
    const wallDark = "#703830";
    const wallLight = "#c07050";
    const mortar = "#805050";
    const ivy = pal.groundAccent;
    const glass = "#d8e8f0";
    const frame = "#4a3028";

    // Base de parede academica — elevacao com sombra sobre o gramado.
    drawWallSurface(ctx, W, H, {
      topHeight: 16,
      sideWidth: 12,
      wallColor: "#5a3020",
      shadowColor: "#2a1a10",
      trimColor: "#4a2818",
    });

    ctx.fillStyle = wallDark;
    ctx.fillRect(0, 0, W, 14);
    ctx.fillRect(0, H - 14, W, 14);
    ctx.fillRect(0, 0, 10, H);
    ctx.fillRect(W - 10, 0, 10, H);

    // Padrão de tijolos nas fachadas superior e inferior.
    ctx.fillStyle = wallMain;
    for (let ty = 0; ty < 14; ty += 4) {
      const offset = Math.floor(ty / 4) % 2 === 0 ? 0 : 6;
      for (let tx = offset; tx < W; tx += 12) {
        ctx.fillRect(tx, ty, 10, 3);
        ctx.fillRect(tx, H - 14 + ty, 10, 3);
      }
    }

    // Junta de argamassa clara.
    ctx.fillStyle = mortar;
    for (let ty = 3; ty < 14; ty += 4) {
      ctx.fillRect(0, ty, W, 1);
      ctx.fillRect(0, H - 14 + ty, W, 1);
    }

    // Janelas arqueadas superiores.
    const topWindowY = 4;
    const bottomWindowY = H - 13;
    const windowX = [28, 56, 84, 148, 176, 204];
    for (const wx of windowX) {
      drawArchWindow(wx, topWindowY, wallLight, glass, frame, true);
      drawArchWindow(wx, bottomWindowY, wallLight, glass, frame, false);
    }

    // Portas centrais.
    drawDoor(W / 2 - 7, 2, true);
    drawDoor(W / 2 - 7, H - 14 + 2, false);

    // Hera subindo pelas quinas.
    drawIvy(8, 0, 2, 14, ivy);
    drawIvy(W - 10, 0, 2, 14, ivy);
    drawIvy(8, H - 14, 2, 14, ivy);
    drawIvy(W - 10, H - 14, 2, 14, ivy);
  }

  function drawArchWindow(
    cx: number,
    cy: number,
    wallLight: string,
    glass: string,
    frame: string,
    archUp: boolean,
  ): void {
    const w = 8;
    const h = 9;
    const r = w / 2;

    ctx.fillStyle = wallLight;
    if (archUp) {
      ctx.fillRect(cx, cy + 2, w, h - 2);
      ctx.beginPath();
      ctx.arc(cx + r, cy + 2, r, Math.PI, 0);
      ctx.fill();
    } else {
      ctx.fillRect(cx, cy, w, h - 2);
      ctx.beginPath();
      ctx.arc(cx + r, cy + h - 2, r, 0, Math.PI);
      ctx.fill();
    }

    ctx.fillStyle = glass;
    if (archUp) {
      ctx.fillRect(cx + 1, cy + 3, w - 2, h - 3);
      ctx.beginPath();
      ctx.arc(cx + r, cy + 3, r - 1, Math.PI, 0);
      ctx.fill();
    } else {
      ctx.fillRect(cx + 1, cy + 1, w - 2, h - 3);
      ctx.beginPath();
      ctx.arc(cx + r, cy + h - 3, r - 1, 0, Math.PI);
      ctx.fill();
    }

    ctx.fillStyle = frame;
    ctx.fillRect(cx + r - 0.5, cy + 2, 1, h - 2);
  }

  function drawDoor(x: number, y: number, isTop: boolean): void {
    const w = 14;
    const h = 11;
    ctx.fillStyle = "#5a4030";
    if (isTop) {
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#3a2a20";
      ctx.fillRect(x + 2, y + 2, 10, 7);
      ctx.fillStyle = "#7a6050";
      ctx.fillRect(x + 1, y, 12, 2);
    } else {
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#3a2a20";
      ctx.fillRect(x + 2, y + 2, 10, 7);
      ctx.fillStyle = "#7a6050";
      ctx.fillRect(x + 1, y + h - 2, 12, 2);
    }
  }

  function drawIvy(x: number, y: number, w: number, h: number, color: string): void {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    for (let iy = y + 2; iy < y + h; iy += 4) {
      ctx.fillRect(x + (iy % 2 === 0 ? -1 : w), iy, 2, 2);
    }
  }

  // ========================================================================
  // Atmosfera — gradiente quente do topo, auréolas dos postes e vinheta.
  // ========================================================================
  function drawAtmosphere(): void {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "rgba(255, 230, 160, 0.14)");
    grad.addColorStop(0.55, "rgba(255, 230, 160, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const vgrad = ctx.createRadialGradient(W / 2, H / 2, H / 3, W / 2, H / 2, H);
    vgrad.addColorStop(0, "rgba(20, 15, 0, 0)");
    vgrad.addColorStop(1, "rgba(20, 15, 0, 0.18)");
    ctx.fillStyle = vgrad;
    ctx.fillRect(0, 0, W, H);
  }

  // ========================================================================
  // Chão — grama esmeralda com folhas caídas e calçada de tijolos.
  // ========================================================================
  function drawGround(pal: ScenarioPalette): void {
    // 1. Grama base e variação de tom.
    ctx.fillStyle = pal.ground;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = pal.groundAccent;
    for (let gy = 0; gy < H; gy += 8) {
      for (let gx = ((gy / 8) % 2) * 8; gx < W; gx += 16) {
        ctx.fillRect(gx, gy, 3, 2);
      }
    }

    // 2. Tufts de grama determinísticos.
    const grassHash = (x: number, y: number): number =>
      ((x * 374761393 + y * 668265263) ^ 0x3e7828) >>> 0;
    for (let gy = 0; gy < H; gy += 4) {
      for (let gx = 0; gx < W; gx += 4) {
        const h = grassHash(gx, gy);
        if (h % 5 === 0) {
          ctx.fillStyle = h % 2 === 0 ? pal.groundAccent : pal.tint;
          ctx.fillRect(gx + (h % 3), gy + (h % 2), 1, 1);
        }
      }
    }

    // 3. Folhas caídas (fora da calçada).
    const leafHash = (x: number, y: number): number =>
      ((x * 374761393 + y * 668265263) ^ 0x7a5e3c1d) >>> 0;
    for (let ly = 0; ly < H; ly += 3) {
      for (let lx = 0; lx < W; lx += 3) {
        if (lx >= PATH_X_MIN && lx < PATH_X_MAX) continue;
        if (ly >= PATH_Y_MIN && ly < PATH_Y_MAX) continue;
        const h = leafHash(lx, ly);
        if (h % 9 === 0) {
          ctx.fillStyle = h % 2 === 0 ? "#c07028" : "#a05020";
          ctx.fillRect(lx + (h % 3), ly + (h % 2), 1, 1);
        }
      }
    }

    // 4. Fundo de argamassa do caminho em cruz.
    const mortar = "#c98b5a";
    const pathDark = "#8a4a2a";
    const pathLight = "#d08a5a";

    ctx.fillStyle = mortar;
    ctx.fillRect(PATH_X_MIN, 0, PATH_X_MAX - PATH_X_MIN, H);
    ctx.fillRect(0, PATH_Y_MIN, W, PATH_Y_MAX - PATH_Y_MIN);

    // 5. Tijolos em aparelho corrido (8×6 com 1px de junta).
    const BRICK_W = 8;
    const BRICK_H = 6;
    const GAP = 1;
    const ROW_H = BRICK_H + GAP;
    const brickHash = (x: number, y: number): number =>
      ((x * 374761393 + y * 668265263) ^ 0x5bf03635) >>> 0;

    for (let by = 0; by < H; by += ROW_H) {
      const offset = Math.floor(by / ROW_H) % 2 === 0 ? 0 : BRICK_W / 2;
      for (let bx = offset; bx < W; bx += BRICK_W + GAP) {
        const overlapsVertical = bx + BRICK_W > PATH_X_MIN && bx < PATH_X_MAX;
        const overlapsHorizontal = by + BRICK_H > PATH_Y_MIN && by < PATH_Y_MAX;
        if (!overlapsVertical && !overlapsHorizontal) continue;

        const h = brickHash(bx, by);
        ctx.fillStyle = h % 5 === 0 ? pathLight : pal.path;
        ctx.fillRect(bx, by, BRICK_W, BRICK_H);
      }
    }

    // 6. Bordas do caminho.
    ctx.globalAlpha = 1;
    ctx.fillStyle = pathDark;
    ctx.fillRect(PATH_X_MIN, 0, 1, H);
    ctx.fillRect(PATH_X_MAX - 1, 0, 1, H);
    ctx.fillRect(0, PATH_Y_MIN, W, 1);
    ctx.fillRect(0, PATH_Y_MAX - 1, W, 1);

    ctx.fillStyle = pathLight;
    ctx.fillRect(PATH_X_MIN + 1, 0, 1, H);
    ctx.fillRect(0, PATH_Y_MIN + 1, W, 1);

    // 7. Tinta sutil por nível.
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = pal.ground;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = pal.path;
    ctx.fillRect(PATH_X_MIN, 0, PATH_X_MAX - PATH_X_MIN, H);
    ctx.fillRect(0, PATH_Y_MIN, W, PATH_Y_MAX - PATH_Y_MIN);
    ctx.restore();
  }

  // ========================================================================
  // Lista de colisão: banda dos prédios + pegadas dos props.
  // ========================================================================
  function solids(): SolidRect[] {
    const result: SolidRect[] = [];
    result.push({ x: 0, y: 0, w: W, h: 14 });
    result.push({ x: 0, y: H - 14, w: W, h: 14 });
    result.push({ x: 0, y: 0, w: 10, h: H });
    result.push({ x: W - 10, y: 0, w: 10, h: H });

    for (const p of PROPS) {
      const fp = propFootprint(p.kind);
      result.push({ x: p.x + fp.x, y: p.y + fp.y, w: fp.w, h: fp.h });
    }
    return result;
  }

  return {
    level: 5,
    name: "Campus Universitário",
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
