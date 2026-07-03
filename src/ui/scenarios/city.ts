// ============================================================================
// Cenário 2 — Centro da Cidade (nível 2).
// Asfalto cinza-escuro com textura de manchas determinísticas, calçada em
// cruz com faixas de pedestres, fachadas de prédios nas quatro bordas com
// janelas acesas (brilho ambarino de fim de tarde), 8 props urbanos.
//
// Segue fielmente o padrão de estrutura de square.ts para manter consistência
// entre cenários e permitir integração polimórfica no overworld.ts.
// ============================================================================

import type { PropPlacement, Scenario, ScenarioPalette, SolidRect } from "./types";
import { drawPropShadow, drawWallSurface } from "./types";

// ============================================================================
// Paleta do Centro da Cidade — asfalto cinza-quente, calçada concreto,
// realce quente para harmonizar com o brilho das janelas.
// ============================================================================
const PALETTE: ScenarioPalette = {
  ground: "#4a4a52",
  groundAccent: "#3a3a42",
  path: "#8a8276",
  tint: "#b0a890",
};

// ============================================================================
// Tipos de props do Centro da Cidade.
// ============================================================================
type CityPropKind =
  | "streetlight"
  | "hydrant"
  | "trashcan"
  | "mailbox"
  | "newspaperbox"
  | "trafficlight"
  | "bike"
  | "bollard";

// Props posicionados nas bordas da calçada (caminho em cruz).
// Caminho: vertical x∈[112,128]; horizontal y∈[72,88].
// Semáforo de canto, longe do centro do cruzamento.
const PROPS: readonly PropPlacement[] = [
  { kind: "streetlight", x: 104, y: 20 },
  { kind: "hydrant", x: 96, y: 52 },
  { kind: "trashcan", x: 138, y: 52 },
  { kind: "mailbox", x: 96, y: 100 },
  { kind: "newspaperbox", x: 132, y: 100 },
  { kind: "trafficlight", x: 97, y: 92 },
  { kind: "bike", x: 100, y: 140 },
  { kind: "bollard", x: 116, y: 136 },
];

/** Factory do cenário Centro da Cidade. Fecha sobre ctx/W/H. */
export function createCity(ctx: CanvasRenderingContext2D, W: number, H: number): Scenario {
  // ---- Pegada de colisão por tipo de prop ----
  function propFootprint(kind: string): SolidRect {
    switch (kind as CityPropKind) {
      case "streetlight":
        return { x: 2, y: 6, w: 4, h: 8 };
      case "hydrant":
        return { x: 0, y: 1, w: 5, h: 6 };
      case "trashcan":
        return { x: 0, y: 0, w: 6, h: 8 };
      case "mailbox":
        return { x: 0, y: 2, w: 6, h: 10 };
      case "newspaperbox":
        return { x: 0, y: 2, w: 8, h: 6 };
      case "trafficlight":
        return { x: 1, y: 10, w: 4, h: 8 };
      case "bike":
        return { x: 0, y: 0, w: 0, h: 0 };
      case "bollard":
        return { x: 1, y: 2, w: 2, h: 4 };
    }
    return { x: 0, y: 0, w: 0, h: 0 };
  }

  function propBaseY(p: PropPlacement): number {
    switch (p.kind as CityPropKind) {
      case "streetlight":
        return p.y + 14;
      case "hydrant":
        return p.y + 7;
      case "trashcan":
        return p.y + 8;
      case "mailbox":
        return p.y + 12;
      case "newspaperbox":
        return p.y + 8;
      case "trafficlight":
        return p.y + 18;
      case "bike":
        return p.y + 6;
      case "bollard":
        return p.y + 6;
    }
    return p.y;
  }

  // ========================================================================
  // Desenho de props — primitivas de canvas. Props urbanos do Centro.
  // ========================================================================
  function drawStreetlight(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 14, 6);
    ctx.fillStyle = "#4a4a52";
    ctx.fillRect(x + 2, y + 2, 2, 12);
    ctx.fillStyle = "#3a3a42";
    ctx.fillRect(x + 1, y + 13, 4, 1);
    ctx.fillRect(x, y, 6, 3);
    ctx.fillStyle = "#f0c860";
    ctx.fillRect(x + 1, y + 1, 4, 1);
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#f0c860";
    ctx.beginPath();
    ctx.arc(x + 3, y + 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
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

  function drawTrashcan(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 8, 6);
    ctx.fillStyle = "#4a4a4a";
    ctx.fillRect(x, y, 6, 8);
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(x - 1, y - 1, 8, 2);
    ctx.fillStyle = "#6a6a6a";
    ctx.fillRect(x + 1, y + 2, 4, 1);
    ctx.fillRect(x + 1, y + 4, 4, 1);
    ctx.fillRect(x + 1, y + 6, 4, 1);
    ctx.fillStyle = "#3a3a3a";
    ctx.fillRect(x, y + 1, 1, 6);
  }

  function drawMailbox(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 12, 6);
    ctx.fillStyle = "#2a4a8a";
    ctx.fillRect(x, y + 2, 6, 10);
    ctx.fillStyle = "#1a3a6a";
    ctx.fillRect(x - 1, y + 2, 8, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + 1, y + 4, 4, 1);
    ctx.fillStyle = "#3a5aaa";
    ctx.fillRect(x + 1, y + 7, 4, 3);
  }

  function drawNewspaperBox(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 8, 8);
    ctx.fillStyle = "#d8b030";
    ctx.fillRect(x, y + 2, 8, 6);
    ctx.fillStyle = "#b89020";
    ctx.fillRect(x - 1, y + 2, 10, 1);
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(x + 1, y + 4, 6, 2);
    ctx.fillStyle = "#f0e8c0";
    ctx.fillRect(x + 1, y + 5, 6, 1);
  }

  function drawTrafficLight(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 18, 6);
    // Poste cinza mais espesso e visível contra o asfalto.
    ctx.fillStyle = "#3a3a3a";
    ctx.fillRect(x + 2, y + 6, 2, 12);
    // Base do poste.
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(x + 1, y + 16, 4, 2);
    // Caixa do semáforo.
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(x, y, 6, 8);
    // Iluminação: lente verde acesa (sinal pedestre/caminho liberado).
    ctx.fillStyle = "#2a8a3a";
    ctx.fillRect(x + 2, y + 4, 2, 2);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#40c060";
    ctx.beginPath();
    ctx.arc(x + 3, y + 5, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawBike(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 6, 12);
    ctx.fillStyle = "#2a2a2a";
    ctx.beginPath();
    ctx.arc(x + 2, y + 4, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 10, y + 4, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5a5a5a";
    ctx.fillRect(x + 2, y + 4, 1, 1);
    ctx.fillRect(x + 10, y + 4, 1, 1);
    ctx.fillStyle = "#8a2a2a";
    ctx.fillRect(x + 3, y + 2, 6, 1);
    ctx.fillRect(x + 4, y + 1, 4, 1);
    ctx.fillRect(x + 2, y + 3, 1, 2);
    ctx.fillRect(x + 10, y + 3, 1, 2);
    ctx.fillStyle = "#3a3a3a";
    ctx.fillRect(x + 9, y, 2, 1);
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(x + 5, y + 1, 2, 1);
  }

  function drawBollard(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 6, 4);
    ctx.fillStyle = "#5a5a5a";
    ctx.fillRect(x + 1, y + 2, 2, 4);
    ctx.fillStyle = "#f0c860";
    ctx.fillRect(x + 1, y + 3, 2, 1);
    ctx.fillRect(x + 1, y + 5, 2, 1);
  }

  function drawProp(p: PropPlacement): void {
    switch (p.kind as CityPropKind) {
      case "streetlight":
        drawStreetlight(p.x, p.y);
        break;
      case "hydrant":
        drawHydrant(p.x, p.y);
        break;
      case "trashcan":
        drawTrashcan(p.x, p.y);
        break;
      case "mailbox":
        drawMailbox(p.x, p.y);
        break;
      case "newspaperbox":
        drawNewspaperBox(p.x, p.y);
        break;
      case "trafficlight":
        drawTrafficLight(p.x, p.y);
        break;
      case "bike":
        drawBike(p.x, p.y);
        break;
      case "bollard":
        drawBollard(p.x, p.y);
        break;
    }
  }

  // ========================================================================
  // Borda: fachadas de prédios em todas as quatro bordas, com janelas
  // acesas determinísticas e halo ambarino suave.
  // ========================================================================
  function drawBorder(pal: ScenarioPalette): void {
    const wallDark = "#3a3a42";
    const wallMid = "#4a4a52";
    const wallLight = "#5a5a62";
    const windowLit = "#f0c860";

    // Base de parede/fachada — elevação com sombra junto ao asfalto.
    drawWallSurface(ctx, W, H, {
      topHeight: 16,
      sideWidth: 12,
      wallColor: "#34343c",
      shadowColor: "#1a1a1e",
      trimColor: "#2a2a32",
    });

    // Blocos verticais superiores/inferiores com variação de cor a cada ~60px.
    for (let bx = 0; bx < W; bx += 60) {
      const w = Math.min(60, W - bx);
      const tone = (bx / 60) % 3 === 0 ? wallDark : (bx / 60) % 3 === 1 ? wallMid : wallLight;
      ctx.fillStyle = tone;
      ctx.fillRect(bx, 0, w, 12);
      ctx.fillRect(bx, H - 12, w, 12);
    }

    // Blocos horizontais laterais (prédios mais estreitos).
    for (let by = 0; by < H; by += 40) {
      const h = Math.min(40, H - by);
      const tone = (by / 40) % 3 === 0 ? wallLight : (by / 40) % 3 === 1 ? wallMid : wallDark;
      ctx.fillStyle = tone;
      ctx.fillRect(0, by, 10, h);
      ctx.fillRect(W - 10, by, 10, h);
    }

    // Grades de janelas na borda superior e inferior.
    const drawWindowRow = (wy: number): void => {
      for (let wx = 12; wx < W - 12; wx += 10) {
        const hash = ((wx * 374761393 + wy * 668265263) ^ 1013904223) >>> 0;
        const lit = hash % 3 === 0;
        if (lit) {
          ctx.globalAlpha = 0.4;
          ctx.fillStyle = windowLit;
          ctx.fillRect(wx - 1, wy - 1, 5, 5);
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = lit ? windowLit : "#2a2a2a";
        ctx.fillRect(wx, wy, 3, 3);
      }
    };

    drawWindowRow(4);
    drawWindowRow(8);
    drawWindowRow(H - 8);
    drawWindowRow(H - 4);

    // Janelas estreitas nas bordas laterais.
    const drawSideWindows = (sx: number): void => {
      for (let sy = 4; sy < H - 8; sy += 10) {
        const hash = ((sx * 374761393 + sy * 668265263) ^ 1013904223) >>> 0;
        const lit = hash % 3 === 0;
        if (lit) {
          ctx.globalAlpha = 0.4;
          ctx.fillStyle = windowLit;
          ctx.fillRect(sx - 1, sy - 1, 4, 4);
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = lit ? windowLit : "#2a2a2a";
        ctx.fillRect(sx, sy, 2, 3);
      }
    };

    drawSideWindows(3);
    drawSideWindows(W - 5);

    // Meio-fio/calçada contínua ao longo das fachadas (marcador visual).
    ctx.fillStyle = pal.path;
    ctx.fillRect(10, 12, W - 20, 2);
    ctx.fillRect(10, H - 14, W - 20, 2);
    ctx.fillRect(10, 12, 2, H - 24);
    ctx.fillRect(W - 12, 12, 2, H - 24);
  }

  // ========================================================================
  // Atmosfera: gradiente frio de céu nublado + vinheta forte.
  // ========================================================================
  function drawAtmosphere(): void {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "rgba(180, 180, 200, 0.10)");
    grad.addColorStop(0.5, "rgba(180, 180, 200, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const vgrad = ctx.createRadialGradient(W / 2, H / 2, H / 3, W / 2, H / 2, H);
    vgrad.addColorStop(0, "rgba(10, 8, 0, 0)");
    vgrad.addColorStop(1, "rgba(10, 8, 0, 0.22)");
    ctx.fillStyle = vgrad;
    ctx.fillRect(0, 0, W, H);
  }

  // ========================================================================
  // Chão: asfalto com textura de manchas + calçada em cruz com faixas
  // de pedestres (zebra).
  // ========================================================================
  function drawGround(pal: ScenarioPalette): void {
    const pathXMin = W / 2 - 8;
    const pathXMax = W / 2 + 8;
    const pathYMin = H / 2 - 8;
    const pathYMax = H / 2 + 8;

    const asphaltHash = (x: number, y: number): number =>
      ((x * 374761393 + y * 668265263) ^ 0x7a5e3b1d) >>> 0;

    // ---- 1. Asfalto base ----
    ctx.fillStyle = pal.ground;
    ctx.fillRect(0, 0, W, H);

    // Manchas determinísticas no asfalto.
    for (let ay = 0; ay < H; ay += 2) {
      for (let ax = 0; ax < W; ax += 2) {
        const h = asphaltHash(ax, ay);
        if (h % 5 === 0) {
          ctx.fillStyle = h % 2 === 0 ? pal.groundAccent : "#5a5a62";
          ctx.fillRect(ax + (h % 2), ay, 1, 1);
        }
      }
    }

    // ---- 2. Calçada em cruz ----
    const pathMain = pal.path;
    const pathLight = pal.tint;
    const pathDark = "#6a6256";

    ctx.globalAlpha = 0.35;
    ctx.fillStyle = pathDark;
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

    ctx.fillStyle = pathMain;
    ctx.fillRect(0, pathYMin, W, 16);
    ctx.fillRect(pathXMin, 0, 16, H);

    ctx.fillStyle = pathLight;
    ctx.fillRect(0, pathYMin, W, 1);
    ctx.fillRect(pathXMin, 0, 1, H);

    ctx.fillStyle = pathDark;
    ctx.fillRect(0, pathYMax - 1, W, 1);
    ctx.fillRect(pathXMax - 1, 0, 1, H);

    // ---- 3. Faixas de pedestres (zebra) em cada rua ----
    // Quatro travessias independentes (N/S/L/O), com intervalo limpo no centro
    // do cruzamento para evitar mancha branca de sobreposição.
    ctx.fillStyle = "#e8e4d8";

    // Norte: barras horizontais sobre o braço vertical, antes do centro.
    for (let py = 64; py < pathYMin - 1; py += 5) {
      ctx.fillRect(pathXMin + 1, py, 14, 3);
    }

    // Sul: barras horizontais após o centro.
    for (let py = pathYMax + 1; py < 98; py += 5) {
      ctx.fillRect(pathXMin + 1, py, 14, 3);
    }

    // Oeste: barras verticais sobre o braço horizontal, antes do centro.
    for (let px = 102; px < pathXMin - 1; px += 5) {
      ctx.fillRect(px, pathYMin + 1, 3, 14);
    }

    // Leste: barras verticais após o centro.
    for (let px = pathXMax + 1; px < 138; px += 5) {
      ctx.fillRect(px, pathYMin + 1, 3, 14);
    }

    // ---- 4. Tinta sutil por nível ----
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = pal.ground;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = pal.path;
    ctx.fillRect(pathXMin, 0, 16, H);
    ctx.fillRect(0, pathYMin, W, 16);
    ctx.restore();
  }

  // ========================================================================
  // Lista de colisão: banda de prédios + pegadas dos props.
  // ========================================================================
  function solids(): SolidRect[] {
    const result: SolidRect[] = [];

    // Banda de prédios nas bordas.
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
    level: 2,
    name: "Centro da Cidade",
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
