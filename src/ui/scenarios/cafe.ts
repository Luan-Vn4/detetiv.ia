// ============================================================================
// Cenário 4 — Café (nível 4).
// Piso de tábuas de madeira, tapete vermelho-acastanhado em cruz, paredes de
// tijolo com janelas iluminadas, balcão de bar, mesas com cadeiras e luminárias
// pendentes. Atmosfera acolhedora com luz quente e piscinas de luz no chão.
// Segue o padrão de estrutura de square.ts para integração polimórfica.
// ============================================================================

import type { PropPlacement, Scenario, ScenarioPalette, SolidRect } from "./types";
import { drawPropShadow, drawWallSurface } from "./types";

// ============================================================================
// Paleta do Café — madeira quente, tapete vermelho-terroso, realce dourado.
// ============================================================================
const PALETTE: ScenarioPalette = {
  ground: "#b88848",
  groundAccent: "#9a6c30",
  path: "#8a4828",
  tint: "#e8c878",
};

// ============================================================================
// Tipos de props do Café.
// ============================================================================
type CafePropKind =
  | "roundtable"
  | "chair"
  | "counter"
  | "espressomachine"
  | "chalkboardmenu"
  | "pendantlamp"
  | "coffeeplant";

// Props posicionados entre os SPOTS dos NPCs, nunca sobre eles.
// SPOTS: (58,56), (178,56), (58,112), (178,112), (118,44), (118,120),
//        (40,84), (200,84).
// Caminho (tapete em cruz): vertical x∈[112,128]; horizontal y∈[72,88].
const PROPS: readonly PropPlacement[] = [
  { kind: "counter", x: 60, y: 12 },
  { kind: "espressomachine", x: 68, y: 8 },

  { kind: "chalkboardmenu", x: 36, y: 2 },

  { kind: "pendantlamp", x: 46, y: 4 },
  { kind: "pendantlamp", x: 156, y: 4 },

  // Grupo superior-esquerdo.
  { kind: "roundtable", x: 40, y: 48 },
  { kind: "chair", x: 34, y: 48 },
  { kind: "chair", x: 52, y: 48 },

  // Grupo superior-direito.
  { kind: "roundtable", x: 148, y: 48 },
  { kind: "chair", x: 142, y: 48 },
  { kind: "chair", x: 160, y: 48 },

  // Grupo inferior-esquerdo.
  { kind: "roundtable", x: 40, y: 104 },
  { kind: "chair", x: 34, y: 104 },
  { kind: "chair", x: 52, y: 104 },

  // Grupo inferior-direito.
  { kind: "roundtable", x: 148, y: 104 },
  { kind: "chair", x: 142, y: 104 },
  { kind: "chair", x: 160, y: 104 },

  { kind: "coffeeplant", x: 12, y: 20 },
];

/** Factory do cenário Café. Fecha sobre ctx/W/H. */
export function createCafe(ctx: CanvasRenderingContext2D, W: number, H: number): Scenario {
  // ---- Pegada de colisão por tipo de prop ----
  function propFootprint(kind: string): SolidRect {
    switch (kind as CafePropKind) {
      case "roundtable":
        return { x: 2, y: 4, w: 8, h: 4 };
      case "chair":
        return { x: 1, y: 4, w: 4, h: 6 };
      case "counter":
        return { x: 0, y: 2, w: 32, h: 12 };
      case "espressomachine":
        return { x: 1, y: 2, w: 8, h: 10 };
      case "chalkboardmenu":
        return { x: 0, y: 0, w: 0, h: 0 };
      case "pendantlamp":
        return { x: 0, y: 0, w: 0, h: 0 };
      case "coffeeplant":
        return { x: 1, y: 6, w: 6, h: 4 };
    }
    return { x: 0, y: 0, w: 0, h: 0 };
  }

  function propBaseY(p: PropPlacement): number {
    switch (p.kind as CafePropKind) {
      case "roundtable":
        return p.y + 8;
      case "chair":
        return p.y + 10;
      case "counter":
        return p.y + 14;
      case "espressomachine":
        return p.y + 12;
      case "coffeeplant":
        return p.y + 10;
    }
    return p.y;
  }

  // ========================================================================
  // Desenho de props — primitivas de canvas.
  // ========================================================================
  function drawRoundTable(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 8, 12);
    ctx.fillStyle = "#a07040";
    ctx.beginPath();
    ctx.ellipse(x + 6, y + 3, 6, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7a5028";
    ctx.fillRect(x + 5, y + 3, 2, 5);
    ctx.fillStyle = "#5a3818";
    ctx.fillRect(x + 4, y + 7, 4, 1);
  }

  function drawChair(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 10, 6);
    ctx.fillStyle = "#8a5a32";
    ctx.fillRect(x + 1, y, 4, 4);
    ctx.fillStyle = "#a07040";
    ctx.fillRect(x + 1, y + 4, 4, 2);
    ctx.fillStyle = "#6a421e";
    ctx.fillRect(x + 1, y + 6, 1, 4);
    ctx.fillRect(x + 4, y + 6, 1, 4);
  }

  function drawCounter(x: number, y: number): void {
    ctx.fillStyle = "#7a5028";
    ctx.fillRect(x, y + 2, 32, 12);
    ctx.fillStyle = "#9a6a38";
    ctx.fillRect(x, y, 32, 3);
    ctx.fillStyle = "#5a3818";
    ctx.fillRect(x, y + 10, 32, 2);
    ctx.fillStyle = "#4a2a12";
    for (let px = x + 4; px < x + 32; px += 8) {
      ctx.fillRect(px, y + 2, 1, 8);
    }
  }

  function drawEspressoMachine(x: number, y: number): void {
    ctx.fillStyle = "#c0c8c8";
    ctx.fillRect(x + 1, y + 2, 8, 10);
    ctx.fillStyle = "#90989a";
    ctx.fillRect(x, y, 10, 3);
    ctx.fillStyle = "#5a5a5a";
    ctx.fillRect(x + 2, y + 6, 2, 4);
    ctx.fillRect(x + 6, y + 6, 2, 4);
    ctx.fillStyle = "#4a4a4a";
    ctx.fillRect(x + 1, y + 5, 8, 1);

    // Puff estático de vapor (não animado — drawProp não recebe frameCount).
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + 3, y - 1, 1, 1);
    ctx.fillRect(x + 5, y - 3, 1, 1);
    ctx.globalAlpha = 1;
  }

  function drawChalkboardMenu(x: number, y: number): void {
    ctx.fillStyle = "#4a3018";
    ctx.fillRect(x - 1, y - 1, 12, 14);
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(x, y, 10, 12);
    ctx.fillStyle = "#e0e0e0";
    ctx.fillRect(x + 1, y + 2, 8, 1);
    ctx.fillRect(x + 2, y + 4, 6, 1);
    ctx.fillRect(x + 1, y + 6, 7, 1);
    ctx.fillRect(x + 2, y + 9, 5, 1);
  }

  function drawPendantLamp(x: number, y: number): void {
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(x + 3, y, 1, 6);
    ctx.fillStyle = "#8a5a32";
    ctx.beginPath();
    ctx.moveTo(x + 1, y + 6);
    ctx.lineTo(x + 5, y + 6);
    ctx.lineTo(x + 4, y + 9);
    ctx.lineTo(x + 2, y + 9);
    ctx.fill();
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = "#ffd880";
    ctx.beginPath();
    ctx.arc(x + 3, y + 9, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawCoffeePlant(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 10, 8);
    ctx.fillStyle = "#a85838";
    ctx.fillRect(x + 1, y + 6, 6, 4);
    ctx.fillStyle = "#8a4828";
    ctx.fillRect(x + 1, y + 9, 6, 1);
    ctx.fillStyle = "#3a6a2a";
    ctx.beginPath();
    ctx.ellipse(x + 4, y + 4, 4, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4a8a3a";
    ctx.beginPath();
    ctx.ellipse(x + 3, y + 3, 2, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5a9a4a";
    ctx.fillRect(x + 2, y + 2, 1, 1);
  }

  function drawProp(p: PropPlacement): void {
    switch (p.kind as CafePropKind) {
      case "roundtable":
        drawRoundTable(p.x, p.y);
        break;
      case "chair":
        drawChair(p.x, p.y);
        break;
      case "counter":
        drawCounter(p.x, p.y);
        break;
      case "espressomachine":
        drawEspressoMachine(p.x, p.y);
        break;
      case "chalkboardmenu":
        drawChalkboardMenu(p.x, p.y);
        break;
      case "pendantlamp":
        drawPendantLamp(p.x, p.y);
        break;
      case "coffeeplant":
        drawCoffeePlant(p.x, p.y);
        break;
    }
  }

  // ========================================================================
  // Borda: paredes de tijolo quente (topo/base) e janelas iluminadas (lados).
  // ========================================================================
  function drawBorder(pal: ScenarioPalette): void {
    const brickBase = pal.groundAccent;
    const brickLight = pal.ground;
    const brickDark = pal.path;
    const windowLit = "#f0c070";

    // Base de parede — tijolos com sombra de junção ao piso.
    drawWallSurface(ctx, W, H, {
      topHeight: 14,
      sideWidth: 12,
      wallColor: "#7a4828",
      shadowColor: "#3a2010",
      trimColor: "#5a3018",
    });

    // Paredes de tijolo nas bordas superior e inferior.
    ctx.fillStyle = brickBase;
    ctx.fillRect(0, 0, W, 12);
    ctx.fillRect(0, H - 12, W, 12);

    for (const by of [0, H - 12]) {
      for (let row = 0; row < 12; row += 4) {
        const y = by + row;
        for (let bx = -8; bx < W; bx += 16) {
          const offset = (row / 4) % 2 === 0 ? 0 : 8;
          const cx = bx + offset;
          if (cx < -2 || cx > W + 2) continue;
          ctx.fillStyle = brickDark;
          ctx.fillRect(cx, y, 14, 3);
          ctx.fillStyle = brickLight;
          ctx.fillRect(cx, y, 14, 1);
        }
      }
    }

    // Paredes laterais com janelas.
    ctx.fillStyle = brickBase;
    ctx.fillRect(0, 0, 10, H);
    ctx.fillRect(W - 10, 0, 10, H);

    function drawWindow(sx: number, sy: number): void {
      ctx.fillStyle = "#3a2a1a";
      ctx.fillRect(sx - 1, sy - 1, 10, 32);
      ctx.fillStyle = windowLit;
      ctx.fillRect(sx, sy, 8, 30);
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = windowLit;
      ctx.fillRect(sx - 2, sy - 2, 12, 34);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#4a3018";
      ctx.fillRect(sx + 3, sy, 2, 30);
      ctx.fillRect(sx, sy + 14, 8, 2);
    }

    drawWindow(1, 50);
    drawWindow(W - 9, 50);

    // Quadros pequenos ao longo da parede superior.
    ctx.fillStyle = "#4a3018";
    const artXs = [20, 42, 110, 176, 198];
    for (const ax of artXs) {
      ctx.fillRect(ax, 4, 6, 4);
      ctx.fillStyle = pal.tint;
      ctx.fillRect(ax + 1, 5, 4, 2);
      ctx.fillStyle = "#4a3018";
    }
  }

  // ========================================================================
  // Atmosfera: luz quente do topo, piscinas das luminárias e vinheta suave.
  // ========================================================================
  function drawAtmosphere(): void {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "rgba(255,200,120,0.18)");
    grad.addColorStop(0.6, "rgba(255,200,120,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Piscinas de luz das luminárias pendentes no chão abaixo delas.
    for (const lamp of PROPS) {
      if (lamp.kind !== "pendantlamp") continue;
      const cx = lamp.x + 3;
      const cy = H - 32;
      const pool = ctx.createRadialGradient(cx, cy, 2, cx, cy, 16);
      pool.addColorStop(0, "rgba(255,210,140,0.20)");
      pool.addColorStop(1, "rgba(255,210,140,0)");
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    const vgrad = ctx.createRadialGradient(W / 2, H / 2, H / 3, W / 2, H / 2, H);
    vgrad.addColorStop(0, "rgba(40,20,0,0)");
    vgrad.addColorStop(1, "rgba(40,20,0,0.20)");
    ctx.fillStyle = vgrad;
    ctx.fillRect(0, 0, W, H);
  }

  // ========================================================================
  // Chão: tábuas de madeira + tapete vermelho-acastanhado em cruz com franjas.
  // ========================================================================
  function drawGround(pal: ScenarioPalette): void {
    const pathXMin = 112;
    const pathXMax = 128;
    const pathYMin = 72;
    const pathYMax = 88;
    const PLANK_H = 6;
    const PLANK_W = 32;

    const plankHash = (x: number, y: number): number =>
      ((x * 374761393 + y * 668265263) ^ 0x7a5e3b1d) >>> 0;

    // ---- 1. Tábuas de madeira ----
    for (let rowY = 0; rowY < H; rowY += PLANK_H) {
      for (let px = 0; px < W; px += PLANK_W) {
        const h = plankHash(px, rowY);
        ctx.fillStyle = h % 2 === 0 ? pal.ground : pal.groundAccent;
        ctx.fillRect(px, rowY, PLANK_W, PLANK_H);
      }
    }

    // Emendas horizontais entre as tábuas.
    ctx.fillStyle = "rgba(80,48,24,0.25)";
    for (let y = PLANK_H; y < H; y += PLANK_H) {
      ctx.fillRect(0, y - 1, W, 1);
    }

    // Emendas verticais deslocadas a cada fileira.
    ctx.fillStyle = "rgba(80,48,24,0.22)";
    for (let rowY = 0; rowY < H; rowY += PLANK_H) {
      const offset = (rowY / PLANK_H) % 2 === 0 ? 0 : PLANK_W / 2;
      for (let px = -PLANK_W; px < W; px += PLANK_W) {
        const cx = px + offset;
        if (cx >= 0 && cx < W) {
          ctx.fillRect(cx, rowY, 1, PLANK_H);
        }
      }
    }

    // Veios/detalhes escuros nas tábuas.
    for (let rowY = 0; rowY < H; rowY += PLANK_H) {
      for (let gx = 0; gx < W; gx += 3) {
        const h = plankHash(gx, rowY);
        if (h % 5 === 0) {
          ctx.fillStyle = "rgba(80,48,24,0.18)";
          ctx.fillRect(gx, rowY + 1 + (h % 4), 1, 1);
        }
      }
    }

    // ---- 2. Tapete em cruz ----
    const rug = pal.path;

    // Corpo do tapete.
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = rug;
    ctx.fillRect(pathXMin, 0, 16, H);
    ctx.fillRect(0, pathYMin, W, 16);
    ctx.globalAlpha = 1;

    // Transição suave (sem meio-fio).
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = rug;
    ctx.fillRect(pathXMin - 2, 0, 2, H);
    ctx.fillRect(pathXMax, 0, 2, H);
    ctx.fillRect(0, pathYMin - 2, W, 2);
    ctx.fillRect(0, pathYMax, W, 2);

    ctx.globalAlpha = 0.15;
    ctx.fillRect(pathXMin - 3, 0, 1, H);
    ctx.fillRect(pathXMax + 1, 0, 1, H);
    ctx.fillRect(0, pathYMin - 3, W, 1);
    ctx.fillRect(0, pathYMax + 1, W, 1);
    ctx.globalAlpha = 1;

    // Franjas nas pontas.
    ctx.fillStyle = "#9a5832";
    for (let fx = pathXMin; fx < pathXMax; fx += 2) {
      ctx.fillRect(fx, 0, 1, 3);
      ctx.fillRect(fx, H - 3, 1, 3);
    }
    for (let fy = pathYMin; fy < pathYMax; fy += 2) {
      ctx.fillRect(0, fy, 3, 1);
      ctx.fillRect(W - 3, fy, 3, 1);
    }
  }

  // ========================================================================
  // Lista de colisão: banda de parede + balcão + pegadas dos props sólidos.
  // ========================================================================
  function solids(): SolidRect[] {
    const result: SolidRect[] = [];

    // Paredes (tijolo + janelas).
    result.push({ x: 0, y: 0, w: W, h: 12 });
    result.push({ x: 0, y: H - 12, w: W, h: 12 });
    result.push({ x: 0, y: 0, w: 10, h: H });
    result.push({ x: W - 10, y: 0, w: 10, h: H });

    for (const p of PROPS) {
      const fp = propFootprint(p.kind);
      if (fp.w > 0 && fp.h > 0) {
        result.push({ x: p.x + fp.x, y: p.y + fp.y, w: fp.w, h: fp.h });
      }
    }

    return result;
  }

  return {
    level: 4,
    name: "Café",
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
