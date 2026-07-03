// ============================================================================
// Cenário 6 — Metrô (nível 6).
// Interior de um vagão de metrô em movimento. O vagão ocupa apenas a largura
// da carroceria (entre as paredes laterais); as zonas externas (cantos)
// mostram o túnel rolando verticalmente, dando a sensação de movimento.
// O teto contém uma porta de intercarro e luzes fluorescentes. Cadeiras
// alinhadas nas duas paredes laterais, sob as janelas.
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
import { drawPropShadow } from "./types";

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
// Tipos de props do vagão de metrô.
// ============================================================================
type MetroPropKind = "trashcan" | "sign" | "map";

// Acessórios do vagão. Cadeiras são desenhadas continuamente nas paredes.
const PROPS: readonly PropPlacement[] = [
  { kind: "trashcan", x: 116, y: 130 },
  { kind: "sign", x: 108, y: 4 },
  { kind: "map", x: 186, y: 8 },
];

// ============================================================================
// Limites do vagão (reutilizados em colisão e renderização).
// O vagão é mais estreito que a tela: paredes laterais com janelas.
// ============================================================================
const CEILING_H = 28;
const FLOOR_Y = 148;
const WALL_L_X = 36;
const WALL_L_END = 42;
const WALL_R_X = 198;
const WALL_R_END = 204;
const WINDOW_TOP = 36;
const WINDOW_BOT = 100;
const CAR_X0 = WALL_L_END;
const CAR_W = WALL_R_X - WALL_L_END;

/** Factory do cenário Metrô. Fecha sobre ctx/W/H. */
export function createMetro(ctx: CanvasRenderingContext2D, W: number, H: number): Scenario {
  // Contador local de frames para o flicker e os reflexos sincronizados.
  let frameCount = 0;

  // ---- Pegada de colisão por tipo de prop ----
  function propFootprint(kind: string): SolidRect {
    switch (kind as MetroPropKind) {
      case "trashcan":
        return { x: 0, y: 2, w: 6, h: 6 };
      case "sign":
        return { x: 0, y: 0, w: 0, h: 0 };
      case "map":
        return { x: 0, y: 0, w: 0, h: 0 };
    }
    return { x: 0, y: 0, w: 0, h: 0 };
  }

  function propBaseY(p: PropPlacement): number {
    switch (p.kind as MetroPropKind) {
      case "trashcan":
        return p.y + 8;
      case "sign":
        return p.y + 8;
      case "map":
        return p.y + 10;
    }
    return p.y;
  }

  // ========================================================================
  // Desenho de props — primitivas de canvas.
  // ========================================================================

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

  function drawProp(p: PropPlacement): void {
    switch (p.kind as MetroPropKind) {
      case "trashcan":
        drawTrashcan(p.x, p.y);
        break;
      case "sign":
        drawSign(p.x, p.y);
        break;
      case "map":
        drawMap(p.x, p.y);
        break;
    }
  }

  // ========================================================================
  // Fundo rolante do túnel — visível nas zonas externas e através das janelas.
  // Dá a sensação de movimento do vagão (vertical).
  // ========================================================================
  const movingBackground: MovingBackground = {
    freezeOnPause: true,
    draw(fc: number): void {
      // O vagão move-se na vertical — o túnel rola de cima para baixo.
      const scroll = fc * 1.2;

      // ---- 1. Base escura do túnel (tela inteira) ----
      ctx.fillStyle = "#1a1a22";
      ctx.fillRect(0, 0, W, H);

      // ---- 2. Trilhos metálicos verticais (fixos, paralelos ao movimento) ----
      ctx.fillStyle = "#5a5a5a";
      ctx.fillRect(W / 2 - 12, 0, 1, H);
      ctx.fillRect(W / 2 + 12, 0, 1, H);
      ctx.fillStyle = "#8a8a8a";
      ctx.fillRect(W / 2 - 11, 0, 1, H);
      ctx.fillRect(W / 2 + 13, 0, 1, H);

      // ---- 3. Dormentes dos trilhos (barras horizontais, rolando verticalmente) ----
      const tieSpacing = 16;
      const tieH = 4;
      ctx.fillStyle = "#3a3028";
      for (let ty = -tieSpacing; ty < H + tieSpacing; ty += tieSpacing) {
        let y = (ty - scroll * 1.5) % (H + tieSpacing);
        if (y < 0) y += H + tieSpacing;
        ctx.fillRect(W / 2 - 16, y, 32, tieH);
      }

      // ---- 4. Pilastras do túnel (barras horizontais escuras, rolando) ----
      const pillarSpacing = 44;
      const pillarH = 5;
      ctx.fillStyle = "#2a2a32";
      for (let py = -pillarSpacing; py < H + pillarSpacing; py += pillarSpacing) {
        let y = (py - scroll * 0.6) % (H + pillarSpacing);
        if (y < 0) y += H + pillarSpacing;
        ctx.fillRect(0, y, W, pillarH);
      }

      // ---- 5. Luzes do túnel (barras horizontais amarelas, rolando rápido) ----
      const lightSpacing = 40;
      const lightH = 3;
      ctx.fillStyle = "#f0e0a0";
      for (let ly = -lightSpacing; ly < H + lightSpacing; ly += lightSpacing) {
        let y = (ly - scroll) % H;
        if (y < 0) y += H;
        ctx.fillRect(0, y, W, lightH);
      }

      // ---- 6. Halos das luzes (brilho suave vertical) ----
      ctx.globalAlpha = 0.15;
      ctx.fillStyle = "#f0e0a0";
      for (let ly = -lightSpacing; ly < H + lightSpacing; ly += lightSpacing) {
        let y = (ly - scroll) % H;
        if (y < 0) y += H;
        ctx.fillRect(0, y - 2, W, lightH + 4);
      }
      ctx.globalAlpha = 1;
    },
  };

  // ========================================================================
  // Chão: piso de borracha do vagão (apenas interior da carroceria).
  // ========================================================================
  function drawGround(pal: ScenarioPalette): void {
    // ---- 1. Piso base do vagão (borracha vinílica) ----
    ctx.fillStyle = pal.ground;
    ctx.fillRect(CAR_X0, CEILING_H, CAR_W, FLOOR_Y - CEILING_H);

    // ---- 2. Padrão de azulejos do piso (xadrez sutil) ----
    const tileSize = 12;
    ctx.fillStyle = pal.groundAccent;
    for (let ty = CEILING_H; ty < FLOOR_Y; ty += tileSize) {
      for (let tx = CAR_X0; tx < CAR_X0 + CAR_W; tx += tileSize) {
        if (((tx / tileSize) ^ (ty / tileSize)) & 1) {
          ctx.fillRect(tx, ty, tileSize, tileSize);
        }
      }
    }

    // ---- 3. Corredor central mais claro ----
    ctx.fillStyle = pal.path;
    ctx.fillRect(W / 2 - 10, CEILING_H, 20, FLOOR_Y - CEILING_H);

    // ---- 4. Contorno do corredor ----
    ctx.fillStyle = "#989488";
    ctx.fillRect(W / 2 - 11, CEILING_H, 1, FLOOR_Y - CEILING_H);
    ctx.fillRect(W / 2 + 10, CEILING_H, 1, FLOOR_Y - CEILING_H);

    // ---- 5. Faixa tátil amarela junto às paredes ----
    ctx.fillStyle = "#e0c040";
    for (let tx = CAR_X0 + 2; tx < CAR_X0 + CAR_W; tx += 4) {
      ctx.fillRect(tx, CEILING_H + 2, 2, 2);
      ctx.fillRect(tx, FLOOR_Y - 6, 2, 2);
    }

    // ---- 6. Sombra das paredes sobre o piso ----
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(CAR_X0, CEILING_H, 6, FLOOR_Y - CEILING_H);
    ctx.fillRect(WALL_R_X - 6, CEILING_H, 6, FLOOR_Y - CEILING_H);
    ctx.globalAlpha = 1;
  }

  // ========================================================================
  // Borda: teto com porta e luzes, paredes laterais com janelas, piso do trilho.
  // Teto e piso têm a largura da carroceria (não da tela inteira).
  // ========================================================================
  function drawBorder(_pal: ScenarioPalette): void {
    // ---- 1. Teto do vagão (apenas largura da carroceria) ----
    ctx.fillStyle = "#3a3a42";
    ctx.fillRect(CAR_X0, 0, CAR_W, CEILING_H);

    // Vigas do teto.
    ctx.fillStyle = "#2a2a32";
    for (let bx = CAR_X0; bx < CAR_X0 + CAR_W; bx += 40) {
      ctx.fillRect(bx, 0, 2, CEILING_H);
    }

    // Luzes de teto (painéis fluorescentes com moldura).
    ctx.fillStyle = "#2a2a32";
    for (let lx = CAR_X0 + 8; lx < CAR_X0 + CAR_W; lx += 48) {
      ctx.fillRect(lx - 1, 3, 30, 8);
    }
    ctx.fillStyle = "#f0e8c0";
    for (let lx = CAR_X0 + 8; lx < CAR_X0 + CAR_W; lx += 48) {
      ctx.fillRect(lx, 4, 28, 6);
    }
    // Brilho das luzes.
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = "#f0e8c0";
    for (let lx = CAR_X0 + 8; lx < CAR_X0 + CAR_W; lx += 48) {
      ctx.fillRect(lx - 2, 2, 32, 10);
    }
    ctx.globalAlpha = 1;

    // ---- 2. Porta de intercarro no teto (centralizada) ----
    drawCarDoor();

    // Borda inferior do teto (moldura).
    ctx.fillStyle = "#4a4a52";
    ctx.fillRect(CAR_X0, CEILING_H - 2, CAR_W, 2);

    // ---- 3. Parede esquerda do vagão (com janela) ----
    drawSideWall(WALL_L_X, WALL_L_END, true);

    // ---- 4. Parede direita do vagão (com janela) ----
    drawSideWall(WALL_R_X, WALL_R_END, false);

    // ---- 5. Piso do trilho (apenas largura da carroceria) ----
    ctx.fillStyle = "#2a2a2e";
    ctx.fillRect(CAR_X0, FLOOR_Y, CAR_W, H - FLOOR_Y);

    // Borda da plataforma do vagão.
    ctx.fillStyle = "#4a4a52";
    ctx.fillRect(CAR_X0, FLOOR_Y, CAR_W, 2);
    ctx.fillStyle = "#5a5a62";
    ctx.fillRect(CAR_X0, FLOOR_Y + 2, CAR_W, 1);
  }

  // ========================================================================
  // Porta de intercarro — painel retangular no teto com janela e maçaneta.
  // ========================================================================
  function drawCarDoor(): void {
    const doorW = 24;
    const doorH = CEILING_H - 4;
    const doorX = W / 2 - doorW / 2;
    const doorY = 2;

    // Moldura da porta.
    ctx.fillStyle = "#2a2a32";
    ctx.fillRect(doorX - 1, doorY - 1, doorW + 2, doorH + 2);

    // Corpo da porta.
    ctx.fillStyle = "#4a4a52";
    ctx.fillRect(doorX, doorY, doorW, doorH);

    // Painel superior (janela da porta).
    ctx.fillStyle = "#1a2a3a";
    ctx.fillRect(doorX + 2, doorY + 2, doorW - 4, 8);
    // Reflexo no vidro da porta.
    ctx.fillStyle = "#3a5a7a";
    ctx.fillRect(doorX + 3, doorY + 3, doorW - 6, 2);

    // Linha divisória central da porta.
    ctx.fillStyle = "#2a2a32";
    ctx.fillRect(doorX + doorW / 2, doorY, 1, doorH);

    // Maçaneta.
    ctx.fillStyle = "#8a8a8a";
    ctx.fillRect(doorX + doorW / 2 - 3, doorY + doorH - 4, 2, 2);
    ctx.fillRect(doorX + doorW / 2 + 1, doorY + doorH - 4, 2, 2);
  }

  // ========================================================================
  // Desenha uma parede lateral do vagão com janela.
  // A janela deixa o movingBackground visível (vidro transparente).
  // ========================================================================
  function drawSideWall(xStart: number, xEnd: number, isLeft: boolean): void {
    const wallW = xEnd - xStart;

    // ---- Parede contínua de cima a baixo (altura total) ----
    ctx.fillStyle = "#3a3a42";
    ctx.fillRect(xStart, 0, wallW, H);

    // Faixa superior (acima da janela) — tom mais claro.
    ctx.fillStyle = "#4a4a52";
    ctx.fillRect(xStart, 0, wallW, WINDOW_TOP);

    // Faixa inferior (abaixo da janela — nível dos assentos).
    ctx.fillStyle = "#3a3a42";
    ctx.fillRect(xStart, WINDOW_BOT, wallW, H - WINDOW_BOT);

    // ---- Moldura da janela ----
    ctx.fillStyle = "#5a5a62";
    ctx.fillRect(xStart, WINDOW_TOP - 2, wallW, 2);
    ctx.fillRect(xStart, WINDOW_BOT, wallW, 2);

    // ---- Vidro da janela (tinta sutil) ----
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = "#a0c0d0";
    ctx.fillRect(xStart, WINDOW_TOP, wallW, WINDOW_BOT - WINDOW_TOP);
    ctx.globalAlpha = 1;

    // ---- Reflexo no vidro (linha diagonal sutil) ----
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = "#d0e0e8";
    ctx.fillRect(xStart, WINDOW_TOP + 4, wallW, 2);
    ctx.globalAlpha = 1;

    // ---- Barra de apoio horizontal na janela (corrediça) ----
    ctx.fillStyle = "#8a8a8a";
    ctx.fillRect(xStart, WINDOW_TOP + (WINDOW_BOT - WINDOW_TOP) / 2 - 1, wallW, 2);
    ctx.fillStyle = "#aaaaaa";
    ctx.fillRect(xStart, WINDOW_TOP + (WINDOW_BOT - WINDOW_TOP) / 2 - 1, wallW, 1);

    // ---- Divisória vertical da janela (moldura central) ----
    if (wallW >= 6) {
      ctx.fillStyle = "#5a5a62";
      ctx.fillRect(xStart + wallW / 2 - 1, WINDOW_TOP, 1, WINDOW_BOT - WINDOW_TOP);
    }

    // ---- Borda externa da parede (escura) ----
    ctx.fillStyle = "#2a2a2e";
    if (isLeft) {
      ctx.fillRect(xStart, 0, 1, H);
    } else {
      ctx.fillRect(xEnd - 1, 0, 1, H);
    }

    // ---- Banco contínuo (assento corrido ao longo da parede) ----
    drawContinuousBench(xStart, xEnd, isLeft);
  }

  // ========================================================================
  // Banco contínuo de metrô — assento corrido ao longo da parede lateral.
  // Encosto vertical + assento saliente + painel frontal, contínuos.
  // ========================================================================
  function drawContinuousBench(xStart: number, xEnd: number, isLeft: boolean): void {
    const benchDepth = 8;
    const benchX = isLeft ? xEnd : xStart - benchDepth;

    // Segmentos contínuos: [yTop, yBot] para cada trecho (teto→janela, janela→piso).
    const segments: ReadonlyArray<readonly [number, number]> = [
      [CEILING_H, WINDOW_TOP],
      [WINDOW_BOT, FLOOR_Y],
    ];

    for (const [segTop, segBot] of segments) {
      const segH = segBot - segTop;
      if (segH <= 0) continue;

      // Sombra do banco no piso (apenas segmento inferior).
      if (segBot === FLOOR_Y) {
        ctx.globalAlpha = 0.2;
        ctx.fillStyle = "#1a1a1a";
        ctx.fillRect(benchX, FLOOR_Y - 2, benchDepth, 2);
        ctx.globalAlpha = 1;
      }

      // Painel frontal do banco (parte de baixo, mais escura).
      ctx.fillStyle = "#2a3a4a";
      ctx.fillRect(benchX, segTop, benchDepth, segH);

      // Encosto vertical (topo do banco, tom médio).
      ctx.fillStyle = "#3a5a7a";
      ctx.fillRect(benchX, segTop, benchDepth, Math.min(segH, 10));

      // Assento saliente (topo, tom claro — onde se senta).
      const seatH = Math.min(4, segH);
      ctx.fillStyle = "#4a7aaa";
      ctx.fillRect(benchX, segTop, benchDepth, seatH);
      ctx.fillStyle = "#6a9ad0";
      ctx.fillRect(benchX, segTop, benchDepth, 1);

      // Divisórias verticais entre assentos (a cada 16px).
      ctx.fillStyle = "#1a2a3a";
      for (let sy = segTop + 8; sy < segBot - 4; sy += 16) {
        ctx.fillRect(benchX, sy, benchDepth, 1);
      }

      // Acabamento superior.
      ctx.fillStyle = "#5a8aba";
      ctx.fillRect(benchX, segTop, benchDepth, 1);
    }

    // Encosto fino contínuo atrás da janela (conecta os dois segmentos).
    const backX = isLeft ? xEnd : xStart - 2;
    ctx.fillStyle = "#2a3a4a";
    ctx.fillRect(backX, WINDOW_TOP, 2, WINDOW_BOT - WINDOW_TOP);
  }

  // ========================================================================
  // Atmosfera: luz tungstênio, reflexos no piso, flicker e vinheta.
  // ========================================================================
  function drawAtmosphere(): void {
    frameCount += 1;

    // Iluminação tungstênio vindo das luzes do teto.
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "rgba(255,200,140,0.16)");
    grad.addColorStop(0.5, "rgba(255,200,140,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Reflexos horizontais fracos no piso, sincronizados com as luzes do túnel.
    const scroll = frameCount * 1.2;
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = "#f0e0a0";
    const spacing = 40;
    for (let barY = -spacing; barY < H + spacing; barY += spacing) {
      let y = (barY - scroll) % H;
      if (y < 0) y += H;
      if (y < FLOOR_Y - 40 || y > FLOOR_Y) continue;
      ctx.fillRect(CAR_X0, y, CAR_W, 3);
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
  // Lista de colisão: paredes do vagão + teto + trilhos + pegadas dos props.
  // O espaço caminhável é mais estreito (entre as paredes laterais).
  // ========================================================================
  function solids(): SolidRect[] {
    const result: SolidRect[] = [];

    // Teto (apenas largura da carroceria; zonas externas são túnel inacessível).
    result.push({ x: 0, y: 0, w: W, h: CEILING_H });

    // Trilhos/poço inferior.
    result.push({ x: 0, y: FLOOR_Y, w: W, h: H - FLOOR_Y });

    // Parede esquerda (zona externa + parede do vagão).
    result.push({ x: 0, y: 0, w: WALL_L_END, h: H });

    // Parede direita (zona externa + parede do vagão).
    result.push({ x: WALL_R_X, y: 0, w: W - WALL_R_X, h: H });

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
    // NPCs são desenhados em pares: drawModernNPC(n.x-14) e drawModernNPC(n.x+2).
    // Sprite ~12px largo → par ocupa n.x-14 até n.x+14. Paredes em 44/196.
    // Centro mínimo à esquerda: 44+14=58; máximo à direita: 196-14=182.
    spotOverrides: {
      0: { x: 62, y: 56 },
      1: { x: 176, y: 56 },
      2: { x: 62, y: 112 },
      3: { x: 176, y: 112 },
      6: { x: 62, y: 84 },
      7: { x: 176, y: 84 },
    },
  };
}
