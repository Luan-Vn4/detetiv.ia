// ============================================================================
// Tipos compartilhados entre todos os módulos de cenário.
// Cada cenário (Praça, Centro, Shopping, Café, Campus, Metrô) implementa a
// interface Scenario, permitindo que overworld.ts delegue renderização
// polimorficamente sem conhecer detalhes de cada ambiente.
// ============================================================================

// ============================================================================
// Retângulo sólido para colisão AABB (axis-aligned bounding box).
// Cada entrada define uma caixa intransponível {x, y, w, h} em coords base.
// ============================================================================
export interface SolidRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Paleta de 4 cores de um cenário (banda quente Minish Cap). */
export interface ScenarioPalette {
  /** Cor principal do chão. */
  readonly ground: string;
  /** Tom secundário do chão (variação de textura). */
  readonly groundAccent: string;
  /** Cor do caminho/área caminhável. */
  readonly path: string;
  /** Realce/atmosfera. */
  readonly tint: string;
}

/** Identificador de tipo de prop (união específica por cenário). */
export type PropKind = string;

/** Um prop posicionado no mundo. */
export interface PropPlacement {
  /** Coordenada world-space (top-left da caixa de desenho). */
  readonly x: number;
  readonly y: number;
  readonly kind: PropKind;
}

/** Camada de fundo em movimento (apenas Metrô). */
export interface MovingBackground {
  /** Desenha a camada rolante. Usa frameCount para o offset horizontal. */
  readonly draw: (frameCount: number) => void;
  /** Congela a animação quando pausado (ESC). Sempre true para o Metrô. */
  readonly freezeOnPause: true;
}

/** Definição completa do ambiente visual de um nível. */
export interface Scenario {
  /** Nível ao qual este cenário está vinculado (1–6). */
  readonly level: number;
  /** Nome legível em pt-BR (ex: "Praça", "Metrô"). */
  readonly name: string;
  /** Paleta de 4 cores do cenário. */
  readonly palette: ScenarioPalette;
  /** Props posicionados (5–8 por cenário). */
  readonly props: readonly PropPlacement[];
  /** Pegada de colisão de um prop (espaço local). Retorno zero-area = não-sólido. */
  readonly propFootprint: (kind: PropKind) => SolidRect;
  /** Y-base para Y-sorting (profundidade). */
  readonly propBaseY: (p: PropPlacement) => number;
  /** Desenha um prop procedural via Canvas 2D. */
  readonly drawProp: (p: PropPlacement) => void;
  /** Desenha o chão + caminho texturizado. */
  readonly drawGround: (pal: ScenarioPalette) => void;
  /** Desenha o tratamento de borda (cerca, fachada, parede, vitrine, túnel). */
  readonly drawBorder: (pal: ScenarioPalette) => void;
  /** Desenha a iluminação/vinheta/atmosfera. */
  readonly drawAtmosphere: () => void;
  /** Lista de colisão completa (banda de borda + pegadas de props, em world-space). */
  readonly solids: () => SolidRect[];
  /** Opcional. Fundo em movimento (apenas Metrô, nível 6). */
  readonly movingBackground?: MovingBackground;
  /** Opcional. Sobrescreve posições de NPC (índice → {x,y}). */
  readonly spotOverrides?: Record<number, { readonly x: number; readonly y: number }>;
}

// ============================================================================
// Utilitário compartilhado: sombra elíptica suave no chão para props.
// ============================================================================
export function drawPropShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
): void {
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = "#1a2a14";
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y, w / 2, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// ============================================================================
// Base de parede compartilhada: cria uma superfície vertical nas bordas,
// separando visualmente o chão do fundo/paredes. Cada cenário chama antes
// de desenhar seus detalhes temáticos (fachadas, arbustos, tijolos, etc.).
// ============================================================================
export interface WallSurfaceOptions {
  /** Altura da parede nas bordas superior/inferior. */
  readonly topHeight?: number;
  /** Largura da parede nas bordas laterais. */
  readonly sideWidth?: number;
  /** Cor da superfície da parede. */
  readonly wallColor: string;
  /** Cor da sombra projetada no chão junto à parede. */
  readonly shadowColor: string;
  /** Cor do friso/destaque no topo da parede (opcional). */
  readonly trimColor?: string;
}

export function drawWallSurface(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  options: WallSurfaceOptions,
): void {
  const topH = options.topHeight ?? 14;
  const sideW = options.sideWidth ?? 10;
  const wall = options.wallColor;
  const shadow = options.shadowColor;
  const trim = options.trimColor;

  // Superfície vertical da parede (topo/base/lados).
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, topH);
  ctx.fillRect(0, H - topH, W, topH);
  ctx.fillRect(0, 0, sideW, H);
  ctx.fillRect(W - sideW, 0, sideW, H);

  // Sombra projetada sobre o chão (junta parede-piso).
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = shadow;
  ctx.fillRect(0, topH, W, 2);
  ctx.fillRect(0, H - topH - 2, W, 2);
  ctx.fillRect(sideW, 0, 2, H);
  ctx.fillRect(W - sideW - 2, 0, 2, H);
  ctx.globalAlpha = 1;

  // Friso no topo da parede, se fornecido.
  if (trim) {
    ctx.fillStyle = trim;
    ctx.fillRect(0, 0, W, 1);
    ctx.fillRect(0, H - 1, W, 1);
    ctx.fillRect(0, 0, 1, H);
    ctx.fillRect(W - 1, 0, 1, H);
  }
}
