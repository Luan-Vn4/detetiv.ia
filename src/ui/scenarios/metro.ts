// ============================================================================
// Cenário 6 — Metrô (nível 6).
// Estação subterrânea com piso de cerâmica, plataforma central, trilhos ao
// fundo e janela contínua mostrando túnel em movimento. A luz tungstênio e
// as barras de luz rolantes são a assinatura atmosférica do nível.
//
// Segue o mesmo padrão de factory dos demais cenários: fecha sobre ctx/W/H e
// retorna um objeto Scenario.
// ============================================================================

import type {
  MovingBackground,
  PropPlacement,
  Scenario,
  ScenarioPalette,
  SolidRect,
} from "./types";
import { drawPropShadow, drawWallSurface } from "./types";

// ============================================================================
// Paleta do Metrô — cinza quente, iluminado por luzes douradas do túnel.
// ============================================================================
const PALETTE: ScenarioPalette = {
  ground: "#c8c4b8",
  groundAccent: "#b0aca0",
  path: "#d8d4c8",
  tint: "#f0e8c0",
};

// ============================================================================
// Tipos de props da estação de metrô.
// ============================================================================
type MetroPropKind =
  | "bench"
  | "trashcan"
  | "ticketmachine"
  | "column"
  | "sign"
  | "map"
  | "turnstile";

// Props dispostos ao longo da plataforma e das paredes da estação.
// Colunas posicionadas entre os SPOTS padrão do nível para não obstruir NPCs.
const PROPS: readonly PropPlacement[] = [
  { kind: "column", x: 90, y: 60 },
  { kind: "column", x: 150, y: 100 },
  { kind: "bench", x: 70, y: 70 },
  { kind: "bench", x: 160, y: 70 },
  { kind: "trashcan", x: 52, y: 74 },
  { kind: "ticketmachine", x: 16, y: 58 },
  { kind: "ticketmachine", x: 216, y: 58 },
  { kind: "turnstile", x: 115, y: 132 },
  { kind: "sign", x: 108, y: 4 },
  { kind: "map", x: 196, y: 8 },
];

// ============================================================================
// Limites do cenário (reutilizados em colisão e renderização).
// ============================================================================
const TOP_WALL_H = 28;
const BOTTOM_WALL_Y = 148;
const WINDOW_Y = 6;
const WINDOW_H = 16;

/** Factory do cenário Metrô. Fecha sobre ctx/W/H. */
export function createMetro(ctx: CanvasRenderingContext2D, W: number, H: number): Scenario {
  // Contador local de frames para o flicker e os reflexos sincronizados.
  let frameCount = 0;

  // ---- Pegada de colisão por tipo de prop ----
  function propFootprint(kind: string): SolidRect {
    switch (kind as MetroPropKind) {
      case "bench":
        return { x: 0, y: 2, w: 14, h: 4 };
      case "trashcan":
        return { x: 0, y: 2, w: 6, h: 6 };
      case "ticketmachine":
        return { x: 0, y: 2, w: 8, h: 14 };
      case "column":
        return { x: 0, y: 4, w: 8, h: 12 };
      case "sign":
        return { x: 0, y: 0, w: 0, h: 0 };
      case "map":
        return { x: 0, y: 0, w: 0, h: 0 };
      case "turnstile":
        return { x: 1, y: 4, w: 4, h: 6 };
    }
    return { x: 0, y: 0, w: 0, h: 0 };
  }

  function propBaseY(p: PropPlacement): number {
    switch (p.kind as MetroPropKind) {
      case "bench":
        return p.y + 7;
      case "trashcan":
        return p.y + 8;
      case "ticketmachine":
        return p.y + 16;
      case "column":
        return p.y + 16;
      case "sign":
        return p.y + 8;
      case "map":
        return p.y + 10;
      case "turnstile":
        return p.y + 10;
    }
    return p.y;
  }

  // ========================================================================
  // Desenho de props — primitivas de canvas.
  // ========================================================================
  function drawBench(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 6, 14);
    ctx.fillStyle = "#5a6a7a";
    ctx.fillRect(x, y + 2, 14, 4);
    ctx.fillStyle = "#3a4a5a";
    ctx.fillRect(x + 1, y + 4, 12, 1);
    ctx.fillStyle = "#7a8a9a";
    ctx.fillRect(x, y + 2, 14, 1);
    ctx.fillStyle = "#2a3a4a";
    ctx.fillRect(x + 1, y + 6, 1, 2);
    ctx.fillRect(x + 12, y + 6, 1, 2);
  }

  function drawTrashcan(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 8, 6);
    ctx.fillStyle = "#6a6a62";
    ctx.fillRect(x, y + 2, 6, 6);
    ctx.fillStyle = "#4a4a42";
    ctx.fillRect(x - 1, y + 1, 8, 2);
    ctx.fillStyle = "#9a9a8a";
    ctx.fillRect(x + 1, y + 4, 4, 1);
    ctx.fillRect(x + 1, y + 6, 4, 1);
  }

  function drawTicketMachine(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 16, 8);
    ctx.fillStyle = "#4a5a6a";
    ctx.fillRect(x, y + 2, 8, 14);
    ctx.fillStyle = "#3a4a5a";
    ctx.fillRect(x - 1, y + 2, 10, 2);
    ctx.fillStyle = "#80a0c0";
    ctx.fillRect(x + 1, y + 5, 6, 4);
    ctx.fillStyle = "#2a3a4a";
    ctx.fillRect(x + 2, y + 11, 4, 3);
    ctx.fillStyle = "#9a9a8a";
    ctx.fillRect(x, y + 15, 8, 1);
  }

  function drawColumn(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 16, 8);
    ctx.fillStyle = "#b8b4a8";
    ctx.fillRect(x, y + 4, 8, 12);
    ctx.fillStyle = "#a09c90";
    ctx.fillRect(x + 1, y + 4, 1, 12);
    ctx.fillRect(x + 6, y + 4, 1, 12);
    ctx.fillStyle = "#d8d4c8";
    ctx.fillRect(x, y + 4, 8, 1);
    ctx.fillStyle = "#989488";
    ctx.fillRect(x - 1, y + 14, 10, 2);
  }

  function drawSign(x: number, y: number): void {
    ctx.fillStyle = "#2a2a32";
    ctx.fillRect(x + 4, y, 2, 4);
    ctx.fillStyle = "#3a3a42";
    ctx.fillRect(x, y + 4, 10, 4);
    ctx.fillStyle = "#f0e8c0";
    ctx.fillRect(x + 2, y + 5, 6, 1);
  }

  function drawMap(x: number, y: number): void {
    ctx.fillStyle = "#3a3a42";
    ctx.fillRect(x, y, 10, 10);
    ctx.fillStyle = "#d8d4c8";
    ctx.fillRect(x + 1, y + 1, 8, 8);
    ctx.fillStyle = "#a05040";
    ctx.fillRect(x + 2, y + 3, 4, 1);
    ctx.fillStyle = "#4a6aa0";
    ctx.fillRect(x + 2, y + 5, 5, 1);
  }

  function drawTurnstile(x: number, y: number): void {
    drawPropShadow(ctx, x + 1, y + 10, 4);
    ctx.fillStyle = "#5a5a5a";
    ctx.fillRect(x + 1, y + 4, 4, 6);
    ctx.fillStyle = "#3a3a3a";
    ctx.fillRect(x, y + 9, 6, 1);
    ctx.fillStyle = "#c0a050";
    ctx.fillRect(x + 2, y + 6, 2, 1);
  }

  function drawProp(p: PropPlacement): void {
    switch (p.kind as MetroPropKind) {
      case "bench":
        drawBench(p.x, p.y);
        break;
      case "trashcan":
        drawTrashcan(p.x, p.y);
        break;
      case "ticketmachine":
        drawTicketMachine(p.x, p.y);
        break;
      case "column":
        drawColumn(p.x, p.y);
        break;
      case "sign":
        drawSign(p.x, p.y);
        break;
      case "map":
        drawMap(p.x, p.y);
        break;
      case "turnstile":
        drawTurnstile(p.x, p.y);
        break;
    }
  }

  // ========================================================================
  // Fundo rolante do túnel (assinatura do Metrô).
  // ========================================================================
  const movingBackground: MovingBackground = {
    freezeOnPause: true,
    draw(frameCount: number): void {
      const scroll = frameCount * 0.5;
      const spacing = 40;
      const barW = 3;

      // Base escura do túnel visível pela janela da parede traseira.
      ctx.fillStyle = "#1a1a22";
      ctx.fillRect(0, WINDOW_Y, W, WINDOW_H);

      // Barras verticais de luz do túnel rolando para a esquerda.
      ctx.fillStyle = "#f0e0a0";
      for (let barX = -spacing; barX < W + spacing; barX += spacing) {
        let x = (barX - scroll) % W;
        if (x < 0) x += W;
        if (x < -barW || x > W) continue;
        ctx.fillRect(x, WINDOW_Y, barW, WINDOW_H);
      }
    },
  };

  // ========================================================================
  // Chão: azulejos da plataforma em xadrez + faixa tátil amarela.
  // ========================================================================
  function drawGround(pal: ScenarioPalette): void {
    const pathXMin = W / 2 - 8;
    const pathXMax = W / 2 + 8;
    const pathYMin = 68;
    const pathYMax = 92;

    // ---- 1. Azulejos da plataforma ----
    ctx.fillStyle = pal.ground;
    ctx.fillRect(0, 0, W, H);

    const tileSize = 16;
    ctx.fillStyle = pal.groundAccent;
    for (let ty = TOP_WALL_H; ty < BOTTOM_WALL_Y; ty += tileSize) {
      for (let tx = 0; tx < W; tx += tileSize) {
        if (((tx / tileSize) ^ (ty / tileSize)) & 1) {
          ctx.fillRect(tx, ty, tileSize, tileSize);
        }
      }
    }

    // ---- 2. Caminho central (plataforma de embarque + escadas) ----
    const pathMain = pal.path;
    const pathLight = pal.tint;
    const pathDark = "#989488";

    // Braço horizontal (concurso principal, mais largo).
    ctx.fillStyle = pathMain;
    ctx.fillRect(0, pathYMin, W, pathYMax - pathYMin);

    // Braço vertical (escadas para saídas, mais estreito).
    ctx.fillStyle = pathMain;
    ctx.fillRect(pathXMin, TOP_WALL_H, pathXMax - pathXMin, BOTTOM_WALL_Y - TOP_WALL_H);

    // Contorno sutil do caminho.
    ctx.fillStyle = pathDark;
    ctx.fillRect(0, pathYMin - 1, W, 1);
    ctx.fillRect(0, pathYMax, W, 1);
    ctx.fillRect(pathXMin - 1, TOP_WALL_H, 1, BOTTOM_WALL_Y - TOP_WALL_H);
    ctx.fillRect(pathXMax, TOP_WALL_H, 1, BOTTOM_WALL_Y - TOP_WALL_H);

    ctx.fillStyle = pathLight;
    ctx.fillRect(0, pathYMin, W, 1);
    ctx.fillRect(pathXMin, TOP_WALL_H, 1, BOTTOM_WALL_Y - TOP_WALL_H);

    // ---- 3. Faixa tátil amarela na borda da plataforma ----
    ctx.fillStyle = "#e0c040";
    const tactileY = [pathYMin + 2, pathYMax - 4];
    for (const y of tactileY) {
      for (let tx = 0; tx < W; tx += 4) {
        ctx.fillRect(tx + 1, y, 2, 2);
      }
    }

    // ---- 4. Sombra de parede sobre o chão (cantos escurecidos) ----
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(0, TOP_WALL_H, 10, BOTTOM_WALL_Y - TOP_WALL_H);
    ctx.fillRect(W - 10, TOP_WALL_H, 10, BOTTOM_WALL_Y - TOP_WALL_H);
    ctx.globalAlpha = 1;
  }

  // ========================================================================
  // Borda: parede traseira com janela do túnel, trilhos e paredes laterais.
  // ========================================================================
  function drawBorder(pal: ScenarioPalette): void {
    // Base de parede/tunel — sombra no encontro com a plataforma.
    drawWallSurface(ctx, W, H, {
      topHeight: TOP_WALL_H,
      sideWidth: 10,
      wallColor: "#7a7670",
      shadowColor: "#1a1a1a",
      trimColor: "#6a665e",
    });

    // Parede traseira (a janela do tunel foi desenhada por movingBackground).
    ctx.fillStyle = "#989488";
    ctx.fillRect(0, 0, W, TOP_WALL_H);

    // Moldura metálica da janela.
    ctx.fillStyle = "#6a6a62";
    ctx.fillRect(0, WINDOW_Y - 1, W, 1);
    ctx.fillRect(0, WINDOW_Y + WINDOW_H, W, 1);

    // Pilastras de suporte espaçadas na parede traseira.
    ctx.fillStyle = "#a09c90";
    for (let px = 20; px < W; px += 60) {
      ctx.fillRect(px, 0, 4, TOP_WALL_H);
    }

    // Paredes laterais do túnel.
    ctx.fillStyle = pal.groundAccent;
    ctx.fillRect(0, TOP_WALL_H, 10, BOTTOM_WALL_Y - TOP_WALL_H);
    ctx.fillRect(W - 10, TOP_WALL_H, 10, BOTTOM_WALL_Y - TOP_WALL_H);

    // Textura de azulejos nas paredes laterais.
    ctx.fillStyle = pal.ground;
    for (let ty = TOP_WALL_H; ty < BOTTOM_WALL_Y; ty += 8) {
      ctx.fillRect(2, ty, 6, 4);
      ctx.fillRect(W - 8, ty, 6, 4);
    }

    // Borda inferior: plataforma + trilhos.
    ctx.fillStyle = "#3a3a42";
    ctx.fillRect(0, BOTTOM_WALL_Y, W, H - BOTTOM_WALL_Y);

    // Trilhos com reflexos metálicos.
    ctx.fillStyle = "#5a5a5a";
    ctx.fillRect(0, BOTTOM_WALL_Y + 6, W, 2);
    ctx.fillStyle = "#8a8a8a";
    for (let rx = 0; rx < W; rx += 20) {
      ctx.fillRect(rx + 4, BOTTOM_WALL_Y + 6, 4, 1);
    }
  }

  // ========================================================================
  // Atmosfera: luz tungstênio, reflexos no piso, flicker e vinheta.
  // ========================================================================
  function drawAtmosphere(): void {
    frameCount += 1;
    const scroll = frameCount * 0.5;

    // Iluminação tungstênio vindo das luzes do teto.
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "rgba(255,200,140,0.16)");
    grad.addColorStop(0.5, "rgba(255,200,140,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Reflexos verticais fracos no piso, sincronizados com as luzes do túnel.
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = "#f0e0a0";
    const spacing = 40;
    for (let barX = -spacing; barX < W + spacing; barX += spacing) {
      let x = (barX - scroll) % W;
      if (x < 0) x += W;
      if (x < -3 || x > W - 3) continue;
      ctx.fillRect(x, BOTTOM_WALL_Y - 40, 3, 36);
    }
    ctx.globalAlpha = 1;

    // Flicker fluorescente sutil a cada ~180 frames.
    if (frameCount % 180 === 0) {
      ctx.globalAlpha = 0.02;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    // Vinheta subterrânea mais forte.
    const vgrad = ctx.createRadialGradient(W / 2, H / 2, H / 4, W / 2, H / 2, H);
    vgrad.addColorStop(0, "rgba(10,8,0,0)");
    vgrad.addColorStop(1, "rgba(10,8,0,0.24)");
    ctx.fillStyle = vgrad;
    ctx.fillRect(0, 0, W, H);
  }

  // ========================================================================
  // Lista de colisão: paredes do túnel + bordas do trilho + pegadas dos props.
  // ========================================================================
  function solids(): SolidRect[] {
    const result: SolidRect[] = [];

    // Parede traseira (túnel).
    result.push({ x: 0, y: 0, w: W, h: TOP_WALL_H });

    // Trilhos/poço inferior.
    result.push({ x: 0, y: BOTTOM_WALL_Y, w: W, h: H - BOTTOM_WALL_Y });

    // Paredes laterais do túnel.
    result.push({ x: 0, y: 0, w: 10, h: H });
    result.push({ x: W - 10, y: 0, w: 10, h: H });

    // Props sólidos.
    for (const p of PROPS) {
      const fp = propFootprint(p.kind);
      if (fp.w === 0 || fp.h === 0) continue;
      result.push({ x: p.x + fp.x, y: p.y + fp.y, w: fp.w, h: fp.h });
    }

    return result;
  }

  return {
    level: 6,
    name: "Metrô",
    palette: PALETTE,
    props: PROPS,
    propFootprint,
    propBaseY,
    drawProp,
    drawGround,
    drawBorder,
    drawAtmosphere,
    solids,
    movingBackground,
  };
}
