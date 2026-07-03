// ============================================================================
// Cenário 3 — Shopping (nível 3).
// Piso de cerâmica polida em tom creme, vitrines de lojas nas quatro bordas,
// passarela central com friso dourado e sete props típicos de shopping
// (carrinho, banco, planta, lixeira, diretório, escada rolante e fonte).
// Atmosfera de luz fluorescente com reflexos suaves no piso.
//
// Segue fielmente a estrutura de square.ts para manter consistência entre os
// cenários e permitir integração polimórfica no overworld.ts.
// ============================================================================

import type { PropPlacement, Scenario, ScenarioPalette, SolidRect } from "./types";
import { drawPropShadow, drawWallSurface } from "./types";

// ============================================================================
// Paleta do Shopping — tons creme-quente, cerâmica polida e realce dourado.
// ============================================================================
const PALETTE: ScenarioPalette = {
  ground: "#e8d8b0",
  groundAccent: "#d8c498",
  path: "#d8a878",
  tint: "#f0e8c8",
};

// ============================================================================
// Tipos de props do Shopping.
// ============================================================================
type MallPropKind =
  | "shoppingcart"
  | "bench"
  | "pottedplant"
  | "trashcan"
  | "directory"
  | "escalator"
  | "fountain";

// Props distribuídos pelo piso do shopping, formando pequenos agrupamentos
// de mobiliário típico. O diretório central fica na passarela como ponto focal.
// Caminho (cruz): vertical x∈[112,128]; horizontal y∈[72,88].
const PROPS: readonly PropPlacement[] = [
  { kind: "directory", x: 120, y: 80 },
  { kind: "shoppingcart", x: 190, y: 34 },
  { kind: "bench", x: 80, y: 120 },
  { kind: "pottedplant", x: 34, y: 120 },
  { kind: "trashcan", x: 40, y: 36 },
  { kind: "fountain", x: 205, y: 120 },
  { kind: "escalator", x: 220, y: 70 },
];

/** Factory do cenário Shopping. Fecha sobre ctx/W/H. */
export function createMall(ctx: CanvasRenderingContext2D, W: number, H: number): Scenario {
  // ---- Pegada de colisão por tipo de prop ----
  function propFootprint(kind: string): SolidRect {
    switch (kind as MallPropKind) {
      case "shoppingcart":
        return { x: 1, y: 4, w: 10, h: 6 };
      case "bench":
        return { x: 0, y: 2, w: 14, h: 4 };
      case "pottedplant":
        return { x: 1, y: 8, w: 6, h: 6 };
      case "trashcan":
        return { x: 0, y: 2, w: 6, h: 8 };
      case "directory":
        return { x: 1, y: 4, w: 6, h: 10 };
      case "escalator":
        return { x: 0, y: 0, w: 16, h: 6 };
      case "fountain":
        return { x: 2, y: 4, w: 10, h: 8 };
    }
    return { x: 0, y: 0, w: 0, h: 0 };
  }

  function propBaseY(p: PropPlacement): number {
    switch (p.kind as MallPropKind) {
      case "shoppingcart":
        return p.y + 10;
      case "bench":
        return p.y + 6;
      case "pottedplant":
        return p.y + 14;
      case "trashcan":
        return p.y + 10;
      case "directory":
        return p.y + 14;
      case "escalator":
        return p.y + 6;
      case "fountain":
        return p.y + 12;
    }
    return p.y;
  }

  // ========================================================================
  // Desenho de props — primitivas de canvas. Objetos de shopping em tons
  // metálicos, madeira e vegetação.
  // ========================================================================
  function drawShoppingCart(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 10, 12);
    // Rodas
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(x + 2, y + 8, 2, 2);
    ctx.fillRect(x + 8, y + 8, 2, 2);
    // Estrutura cromada
    ctx.fillStyle = "#9a9a9a";
    ctx.fillRect(x + 1, y + 6, 10, 1);
    ctx.fillRect(x + 1, y + 4, 1, 4);
    ctx.fillRect(x + 10, y + 4, 1, 4);
    // Cesto
    ctx.fillStyle = "#b8c0c8";
    ctx.fillRect(x + 2, y + 1, 8, 4);
    ctx.fillStyle = "#8a949e";
    ctx.fillRect(x + 2, y + 1, 8, 1);
    ctx.fillRect(x + 2, y + 3, 8, 1);
    // Grade
    ctx.fillStyle = "#6a747e";
    ctx.fillRect(x + 4, y + 2, 1, 2);
    ctx.fillRect(x + 7, y + 2, 1, 2);
  }

  function drawBench(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 6, 14);
    // Pés cromados
    ctx.fillStyle = "#b0b0b0";
    ctx.fillRect(x + 1, y + 4, 1, 2);
    ctx.fillRect(x + 12, y + 4, 1, 2);
    // Assento
    ctx.fillStyle = "#9a6a4a";
    ctx.fillRect(x, y + 2, 14, 2);
    // Encosto
    ctx.fillStyle = "#8a5a3a";
    ctx.fillRect(x, y, 14, 2);
    // Realce
    ctx.fillStyle = "#b07a52";
    ctx.fillRect(x, y + 2, 14, 1);
  }

  function drawPottedPlant(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 14, 8);
    // Vaso
    ctx.fillStyle = "#8a5838";
    ctx.fillRect(x + 1, y + 10, 6, 4);
    ctx.fillStyle = "#6a4024";
    ctx.fillRect(x + 1, y + 13, 6, 1);
    // Copa (folhas arredondadas)
    ctx.fillStyle = "#4a8a3a";
    ctx.beginPath();
    ctx.arc(x + 4, y + 5, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5a9a4a";
    ctx.beginPath();
    ctx.arc(x + 3, y + 4, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 5, y + 3, 2, 0, Math.PI * 2);
    ctx.fill();
    // Tronco
    ctx.fillStyle = "#5a4020";
    ctx.fillRect(x + 3, y + 8, 2, 3);
  }

  function drawTrashcan(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 10, 6);
    // Corpo metálico
    ctx.fillStyle = "#9a9a9a";
    ctx.fillRect(x, y + 2, 6, 8);
    ctx.fillStyle = "#bababa";
    ctx.fillRect(x + 1, y + 3, 4, 6);
    // Tampa
    ctx.fillStyle = "#7a7a7a";
    ctx.fillRect(x - 1, y + 1, 8, 2);
    // Abertura
    ctx.fillStyle = "#4a4a4a";
    ctx.fillRect(x + 1, y, 4, 1);
    // Detalhe lateral
    ctx.fillStyle = "#6a6a6a";
    ctx.fillRect(x, y + 2, 1, 8);
  }

  function drawDirectory(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 14, 8);
    // Base
    ctx.fillStyle = "#4a4a4a";
    ctx.fillRect(x + 2, y + 10, 4, 4);
    // Haste
    ctx.fillStyle = "#7a7a7a";
    ctx.fillRect(x + 3, y + 4, 2, 7);
    // Painel
    ctx.fillStyle = "#2a3a4a";
    ctx.fillRect(x + 1, y + 1, 6, 6);
    ctx.fillStyle = "#a8c8e8";
    ctx.fillRect(x + 2, y + 2, 4, 4);
    // Ícone de mapa simplificado
    ctx.fillStyle = "#4a6a8a";
    ctx.fillRect(x + 3, y + 3, 2, 1);
    ctx.fillRect(x + 3, y + 5, 2, 1);
  }

  function drawEscalator(x: number, y: number): void {
    // Apenas a base é sólida; a faixa inclinada é visual.
    drawPropShadow(ctx, x, y + 6, 16);
    // Base
    ctx.fillStyle = "#6a6a6a";
    ctx.fillRect(x, y + 4, 16, 2);
    ctx.fillStyle = "#8a8a8a";
    ctx.fillRect(x, y + 3, 16, 1);
    // Degraus
    ctx.fillStyle = "#4a4a4a";
    for (let i = 0; i < 16; i += 3) {
      ctx.fillRect(x + i, y + 4, 1, 2);
    }
    // Faixa inclinada visual
    ctx.fillStyle = "#7a7a7a";
    ctx.fillRect(x, y + 6, 16, 12);
    ctx.fillStyle = "#9a9a9a";
    for (let i = 0; i < 14; i += 4) {
      ctx.fillRect(x + i, y + 7 + i, 4, 1);
    }
    // Corrimão
    ctx.fillStyle = "#b8b0a0";
    ctx.fillRect(x, y + 6, 16, 1);
  }

  function drawFountain(x: number, y: number): void {
    drawPropShadow(ctx, x, y + 12, 14);
    // Borda inferior
    ctx.fillStyle = "#a89a88";
    ctx.fillRect(x + 2, y + 8, 10, 4);
    ctx.fillStyle = "#c8b8a0";
    ctx.fillRect(x + 3, y + 9, 8, 1);
    // Água
    ctx.fillStyle = "#6aa8c8";
    ctx.beginPath();
    ctx.arc(x + 7, y + 8, 5, 0, Math.PI * 2);
    ctx.fill();
    // Brilho
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "#c8e8f8";
    ctx.beginPath();
    ctx.arc(x + 5, y + 6, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Tier central
    ctx.fillStyle = "#989080";
    ctx.fillRect(x + 4, y + 5, 6, 3);
    ctx.fillStyle = "#7aaccc";
    ctx.fillRect(x + 5, y + 4, 4, 1);
  }

  function drawProp(p: PropPlacement): void {
    switch (p.kind as MallPropKind) {
      case "shoppingcart":
        drawShoppingCart(p.x, p.y);
        break;
      case "bench":
        drawBench(p.x, p.y);
        break;
      case "pottedplant":
        drawPottedPlant(p.x, p.y);
        break;
      case "trashcan":
        drawTrashcan(p.x, p.y);
        break;
      case "directory":
        drawDirectory(p.x, p.y);
        break;
      case "escalator":
        drawEscalator(p.x, p.y);
        break;
      case "fountain":
        drawFountain(p.x, p.y);
        break;
    }
  }

  // ========================================================================
  // Borda — vitrines de lojas com toldos listrados, janelas e portas.
  // ========================================================================
  function drawStorefront(x: number, y: number, w: number, h: number, horizontal: boolean): void {
    const awningColors = ["#c84a3a", "#d86a2a", "#c89a2a", "#a84a5a", "#3a7a9a"];
    const color = awningColors[(Math.floor(x / 3) + Math.floor(y / 5)) % awningColors.length];

    // Parede interna
    ctx.fillStyle = "#e8d8c0";
    ctx.fillRect(x, y, w, h);

    // Toldo listrado mais alto e visível
    const awningSize = horizontal ? 9 : 7;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, horizontal ? w : awningSize, horizontal ? awningSize : h);
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    const stripeCount = horizontal ? Math.ceil(w / 6) : Math.ceil(h / 6);
    for (let i = 0; i < stripeCount; i++) {
      if (horizontal) {
        ctx.fillRect(x + i * 6, y, 3, awningSize);
      } else {
        ctx.fillRect(x, y + i * 6, awningSize, 3);
      }
    }
    // Franja do toldo
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    if (horizontal) {
      ctx.fillRect(x, y + awningSize - 1, w, 1);
    } else {
      ctx.fillRect(x + awningSize - 1, y, 1, h);
    }

    // Janela de vitrine com moldura
    if (horizontal) {
      const winW = Math.max(4, w - 10);
      const winH = Math.max(4, h - 16);
      // Moldura
      ctx.fillStyle = "#5a5040";
      ctx.fillRect(x + 3, y + 10, winW + 2, winH + 2);
      // Vidro
      ctx.fillStyle = "#c8e0f0";
      ctx.fillRect(x + 4, y + 11, winW, winH);
      // Reflexo
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(x + 4, y + 11, winW / 2, winH / 2);
      // Manequim / display colorido
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = "#d86a6a";
        ctx.fillRect(x + 6, y + 14, 4, 6);
        ctx.fillStyle = "#3a2a1a";
        ctx.fillRect(x + 7, y + 12, 2, 2);
      }
      // Etiqueta de SALE (círculo amarelo)
      ctx.fillStyle = "#f0c030";
      ctx.beginPath();
      ctx.arc(x + winW - 4, y + 14, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const winW = Math.max(4, w - 10);
      const winH = Math.max(4, h - 14);
      ctx.fillStyle = "#5a5040";
      ctx.fillRect(x + 4, y + 5, winW + 2, winH + 2);
      ctx.fillStyle = "#c8e0f0";
      ctx.fillRect(x + 5, y + 6, winW, winH);
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(x + 5, y + 6, winW / 2, winH / 2);
      if ((x + y) % 2 === 1) {
        ctx.fillStyle = "#5a9ad8";
        ctx.fillRect(x + 7, y + 10, 4, 5);
        ctx.fillStyle = "#3a2a1a";
        ctx.fillRect(x + 8, y + 8, 2, 2);
      }
      ctx.fillStyle = "#f0c030";
      ctx.beginPath();
      ctx.arc(x + winW - 2, y + 9, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Porta
    ctx.fillStyle = "#6a5a48";
    if (horizontal) {
      ctx.fillRect(x + w / 2 - 3, y + h - 6, 6, 6);
    } else {
      ctx.fillRect(x + w - 5, y + h / 2 - 3, 5, 6);
    }
  }

  function drawHangingSign(x: number, y: number): void {
    // Placa suspensa central "MALL"
    ctx.fillStyle = "#3a3a4a";
    ctx.fillRect(x - 1, y - 1, 42, 16);
    ctx.fillStyle = "#2a2a3a";
    ctx.fillRect(x - 1, y + 14, 42, 2);
    // Correntes
    ctx.fillStyle = "#7a7a7a";
    ctx.fillRect(x + 5, y - 6, 1, 6);
    ctx.fillRect(x + 35, y - 6, 1, 6);
    // Letras M A L L simplificadas (pixels brancos)
    ctx.fillStyle = "#ffffff";
    // M
    ctx.fillRect(x + 4, y + 3, 1, 8);
    ctx.fillRect(x + 8, y + 3, 1, 8);
    ctx.fillRect(x + 5, y + 4, 1, 2);
    ctx.fillRect(x + 7, y + 4, 1, 2);
    ctx.fillRect(x + 6, y + 5, 1, 2);
    // A
    ctx.fillRect(x + 12, y + 3, 1, 8);
    ctx.fillRect(x + 16, y + 3, 1, 8);
    ctx.fillRect(x + 13, y + 3, 3, 1);
    ctx.fillRect(x + 13, y + 6, 3, 1);
    // L
    ctx.fillRect(x + 20, y + 3, 1, 8);
    ctx.fillRect(x + 20, y + 10, 4, 1);
    // L
    ctx.fillRect(x + 27, y + 3, 1, 8);
    ctx.fillRect(x + 27, y + 10, 4, 1);
  }

  function drawBorder(pal: ScenarioPalette): void {
    void pal;
    const storefrontW = 48;
    const storefrontH = 48;

    // Parede base das lojas — eleva o fundo acima do piso.
    drawWallSurface(ctx, W, H, {
      topHeight: 20,
      sideWidth: 16,
      wallColor: "#d8c8b0",
      shadowColor: "#5a5040",
      trimColor: "#c8b8a0",
    });

    // Lojas superiores (5 de ~48px)
    for (let sx = 0; sx < W; sx += storefrontW) {
      const w = Math.min(storefrontW, W - sx);
      drawStorefront(sx, 0, w, 20, true);
    }
    // Lojas inferiores
    for (let sx = 0; sx < W; sx += storefrontW) {
      const w = Math.min(storefrontW, W - sx);
      drawStorefront(sx, H - 20, w, 20, true);
    }
    // Lojas laterais (3 de ~48px, com pequeno espaço)
    const sideYStart = 8;
    for (let sy = sideYStart; sy < H - storefrontH; sy += storefrontH) {
      drawStorefront(0, sy, 18, storefrontH, false);
      drawStorefront(W - 18, sy, 18, storefrontH, false);
    }

    // Piso elevado na base das vitrines (banda de parede)
    ctx.fillStyle = "#d8c8b0";
    ctx.fillRect(0, 18, W, 2);
    ctx.fillRect(0, H - 22, W, 2);
    ctx.fillRect(18, 0, 2, H);
    ctx.fillRect(W - 20, 0, 2, H);

    // Placa suspensa "MALL" no centro superior
    drawHangingSign(W / 2 - 20, 18);
  }

  // ========================================================================
  // Atmosfera — luz fluorescente fria no topo, reflexo quente no chão e
  // traço especular diagonal no piso polido.
  // ========================================================================
  function drawAtmosphere(): void {
    // Teto/topo mais escuro para ler como ambiente interno fechado.
    const ceilingGrad = ctx.createLinearGradient(0, 0, 0, H / 2);
    ceilingGrad.addColorStop(0, "rgba(40,40,55,0.14)");
    ceilingGrad.addColorStop(1, "rgba(40,40,55,0)");
    ctx.fillStyle = ceilingGrad;
    ctx.fillRect(0, 0, W, H);

    // Iluminação fluorescente superior
    const topGrad = ctx.createLinearGradient(0, 0, 0, H);
    topGrad.addColorStop(0, "rgba(220,230,255,0.14)");
    topGrad.addColorStop(0.55, "rgba(220,230,255,0)");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, H);

    // Reflexo quente vindo do piso
    const floorGrad = ctx.createLinearGradient(0, H / 2, 0, H);
    floorGrad.addColorStop(0, "rgba(240,232,200,0)");
    floorGrad.addColorStop(1, "rgba(240,232,200,0.10)");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 0, W, H);

    // Manchas de calor dos toldos (áreas próximas às bordas)
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = "#c86a3a";
    ctx.fillRect(0, 0, W, 14);
    ctx.fillRect(0, H - 14, W, 14);
    ctx.fillRect(0, 0, 14, H);
    ctx.fillRect(W - 14, 0, 14, H);
    ctx.globalAlpha = 1;

    // Brilho especular diagonal no piso
    ctx.save();
    ctx.globalAlpha = 0.04;
    ctx.fillStyle = "#ffffff";
    ctx.translate(0, 0);
    ctx.rotate((-30 * Math.PI) / 180);
    ctx.fillRect(-40, 60, W * 1.8, 14);
    ctx.restore();
  }

  // ========================================================================
  // Chão — cerâmica polida em dama de dois tons com passarela central
  // mais quente e friso dourado nas bordas do caminho.
  // ========================================================================
  function drawGround(pal: ScenarioPalette): void {
    const tileSize = 8;
    const pathXMin = W / 2 - 8;
    const pathXMax = W / 2 + 8;
    const pathYMin = H / 2 - 8;
    const pathYMax = H / 2 + 8;

    // ---- 1. Piso base em dama de ladrilhos pequenos (piso interno) ----
    for (let row = 0; row < H; row += tileSize) {
      for (let col = 0; col < W; col += tileSize) {
        const isAccent = (col / tileSize + row / tileSize) % 2 === 1;
        ctx.fillStyle = isAccent ? pal.groundAccent : pal.ground;
        ctx.fillRect(col, row, tileSize, tileSize);
      }
    }

    // ---- 2. Passarela central (cruz com tom mais quente) ----
    for (let row = 0; row < H; row += tileSize) {
      for (let col = 0; col < W; col += tileSize) {
        const inVertical = col >= pathXMin && col < pathXMax;
        const inHorizontal = row >= pathYMin && row < pathYMax;
        if (!(inVertical || inHorizontal)) continue;

        const isAccent = (col / tileSize + row / tileSize) % 2 === 0;
        ctx.fillStyle = isAccent ? pal.path : pal.tint;
        ctx.globalAlpha = 0.55;
        ctx.fillRect(col, row, tileSize, tileSize);
        ctx.globalAlpha = 1;
      }
    }

    // ---- 3. Friso dourado nas bordas do caminho ----
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(pathXMin, 0, 1, H);
    ctx.fillRect(pathXMax, 0, 1, H);
    ctx.fillRect(0, pathYMin, W, 1);
    ctx.fillRect(0, pathYMax, W, 1);

    // ---- 4. Reflexo sutil de piso polido ----
    ctx.save();
    ctx.globalAlpha = 0.18;
    const sheen = ctx.createLinearGradient(0, 0, W, H);
    sheen.addColorStop(0, "rgba(255,255,255,0)");
    sheen.addColorStop(0.4, "rgba(255,255,255,0.14)");
    sheen.addColorStop(0.6, "rgba(255,255,255,0.14)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.translate(-20, 20);
    ctx.rotate((-22 * Math.PI) / 180);
    ctx.fillRect(0, 0, W * 2, 20);
    ctx.restore();
  }

  // ========================================================================
  // Lista de colisão: bandas de vitrine + pegadas de props.
  // ========================================================================
  function solids(): SolidRect[] {
    const result: SolidRect[] = [];

    // Banda de parede das vitrines
    result.push({ x: 0, y: 0, w: W, h: 10 });
    result.push({ x: 0, y: H - 10, w: W, h: 10 });
    result.push({ x: 0, y: 0, w: 10, h: H });
    result.push({ x: W - 10, y: 0, w: 10, h: H });

    // Props
    for (const p of PROPS) {
      const fp = propFootprint(p.kind);
      result.push({ x: p.x + fp.x, y: p.y + fp.y, w: fp.w, h: fp.h });
    }

    return result;
  }

  return {
    level: 3,
    name: "Shopping",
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
