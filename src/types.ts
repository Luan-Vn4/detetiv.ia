// ============================================================================
// Tipos de dados do conteúdo do jogo.
// Cada "desafio" (par de NPCs) é uma pasta em /public/challenges com 4 arquivos:
//   - image.(svg|png|jpg)   -> a imagem do post a ser analisado
//   - conversation.json     -> a discussão dos NPCs (balão de texto antes do post)
//   - attention-points.json -> regiões da imagem que denunciam ser IA
//   - meta.json             -> gabarito (é IA?) + explicação educativa
// ============================================================================

/** Uma fala da discussão entre os dois estranhos (balão de introdução). */
export interface DialogueLine {
  /** "1" = NPC da esquerda, "2" = NPC da direita. */
  character: "1" | "2";
  text: string;
}

/**
 * Um ponto de atenção na imagem: a coordenada em PIXELS dentro da imagem
 * (no espaço do `viewBox`/tamanho natural da imagem) e a dica curta que
 * aparece coladinha nele durante o feedback (Princípio da Proximidade Espacial).
 */
export interface AttentionPoint {
  coordinate: [number, number];
  message: string;
}

/** Gabarito + explicação. Arquivo meta.json (fácil de editar à mão). */
export interface ChallengeMeta {
  /** true = imagem gerada por IA (resposta correta é "Gerado por IA"). */
  isAI: boolean;
  /** true = post é prejudicial (discurso de ódio, desinformação, ofensivo). */
  isPrejudicial: boolean;
  /** Nome do arquivo de imagem dentro da pasta (ex.: "image.svg"). */
  image: string;
  /** Veredito curto mostrado no feedback (1 frase) — dimensão IA/real. */
  verdict: string;
  /** Explicação curta do porquê é prejudicial (mostrada no feedback). */
  prejudicialVerdict?: string;
  /** Largura/altura natural da imagem em px (p/ posicionar os marcadores). */
  imageSize: [number, number];
  /** @ do "perfil" que postou (opcional, só estética do feed). */
  handle?: string;
  /** Legenda do post no feed (opcional). */
  caption?: string;
}

/**
 * Julgamento do jogador em duas dimensões independentes:
 * 1. A imagem é real ou gerada por IA?
 * 2. O post é prejudicial (discurso de ódio, desinformação, ofensivo)?
 */
export interface Judgment {
  /** Passo 1: true = "Gerado por IA", false = "Real". */
  saidAI: boolean;
  /** Passo 2: true = "Denunciar como prejudicial", false = "Não". */
  reportedPrejudicial: boolean;
}

/** Desafio totalmente carregado e pronto para jogar. */
export interface Challenge {
  level: number;
  pair: number;
  imageUrl: string;
  conversation: DialogueLine[];
  attentionPoints: AttentionPoint[];
  meta: ChallengeMeta;
}

/** manifest.json: diz quais níveis/pares existem em disco. */
export interface Manifest {
  levels: { level: number; pairs: number[] }[];
}

export type Screen =
  | "title"
  | "levelselect"
  | "overworld"
  | "dialogue"
  | "feed"
  | "feedback"
  | "levelup"
  | "gameover"
  | "win";

// ============================================================================
// Modelos de renderização (overhaul visual "Minish Cap").
// São constructos em memória consumidos por src/ui/overworld.ts e src/ui/hud.ts.
// NÃO alteram o GameState persistido nem o conteúdo de /public/challenges
// (contrato C8 / FR-006 — a reforma é estritamente visual).
// ============================================================================

/** Licença admitida para qualquer asset empacotado (contrato C1 / FR-008). */
export type AssetLicense = "CC0" | "CC-BY";

/** Direção de um personagem; ordem das linhas da spritesheet (contrato C2). */
export type Direction = "down" | "left" | "up" | "right";

/**
 * Retângulo de origem de um único quadro dentro de uma spritesheet
 * (coordenadas inteiras; draw com `ctx.imageSmoothingEnabled = false`).
 */
export interface Frame {
  /** Coordenada X (em px) do quadro na sheet. */
  sx: number;
  /** Coordenada Y (em px) do quadro na sheet. */
  sy: number;
  /** Largura lógica do quadro (px). */
  sw: number;
  /** Altura lógica do quadro (px). */
  sh: number;
}

/**
 * Um arquivo de arte empacotado (spritesheet ou tileset) carregado na inicialização.
 * Entidade ArtAsset (data-model.md).
 */
export interface ArtAsset {
  /** Chave lógica (ex.: "hero_walk", "tileset_ground"). */
  id: string;
  /** Caminho sob public/assets/. */
  url: string;
  /** Licença; deve satisfazer FR-008. */
  license: AssetLicense;
  /** Autor + URL de origem (registrado em public/assets/LICENSE-ASSETS.txt). */
  attribution: string;
  /** Tamanho lógico do quadro em px (16 p/ personagens e tiles). */
  frameWidth: number;
  /** Tamanho lógico do quadro em px. */
  frameHeight: number;
  /** Imagem decodificada (em cache após o carregamento). */
  sheetImage: HTMLImageElement;
}

/**
 * Ciclo de caminhada direcional de um personagem (hero ou NPC).
 * Entidade WalkCycle (data-model.md). Exatamente 4 quadros por direção (FR-002).
 */
export interface WalkCycle {
  /** ArtAsset de suporte. */
  artAssetId: string;
  /** Quadros de caminhada por direção (4 por direção). */
  directions: Record<Direction, Frame[]>;
  /** Quadro parado por direção (reaproveita o quadro 1). */
  idleFrame: Record<Direction, Frame>;
  /** Quadro de "falando" (hero, somente direção baixo). Opcional. */
  interactFrame?: Frame;
}

/** Papel semântico de um tile de chão 16×16 (contrato C3 / FR-003). */
export type TileKind = "grass" | "grass-tuft" | "path" | "path-edge" | "scatter";

/**
 * Tile de chão/prop reaproveitável compondo o overworld. Entidade Tile.
 */
export interface Tile {
  /** Tileset ArtAsset de suporte. */
  artAssetId: string;
  /** Índice de coluna da célula na sheet. */
  tileX: number;
  /** Índice de linha da célula na sheet. */
  tileY: number;
  /** Papel semântico. */
  kind: TileKind;
}

/** Tipo de prop decorativo posicionado no overworld (contrato C4 / FR-004). */
export type PropType = "tree" | "bush" | "rock" | "fence" | "flower";

/**
 * Prop decorativo posicionado no overworld (árvore, arbusto, pedra...).
 * Entidade PropInstance.
 */
export interface PropInstance {
  /** ArtAsset props_nature de suporte. */
  artAssetId: string;
  /** Tipo do prop. */
  type: PropType;
  /** Posição de coluna na grade. */
  gridX: number;
  /** Posição de linha na grade. */
  gridY: number;
  /** Árvores: true (mais alto que o jogador). */
  tallerThanPlayer: boolean;
}

/** Estado de intertação refletido no balão sobre o NPC (FR-005). */
export type SpeechState = "arguing" | "resolved";

/**
 * Balão visual sobre um NPC refletindo o estado de interação
 * (reaproveita o drawSpeechIcon existente). Entidade SpeechStateIndicator.
 */
export interface SpeechStateIndicator {
  /** ArtAsset speech_icons de suporte. */
  artAssetId: string;
  /** Estado mapeado para os ícones !? / ✓ existentes. */
  state: SpeechState;
}

/** Métrica real do jogo exibida em um badge flutuante (contrato C5 / FR-001). */
export type HudStat = "level" | "time" | "score" | "alienation";

/** Forma do badge flutuante (sem placa de fundo — Q1 travado). */
export type HudForm = "circular-icon" | "slim-meter";

/** Âncora de posicionamento flutuante sobre a cena. */
export type HudAnchor = "top-left" | "top-right" | "top-center" | "bottom-left" | "bottom-right";

/**
 * Widget de HUD flutuante iconográfico (substitui as placas .chip ornamentadas).
 * Entidade HudBadge. Sem placa de fundo; contorno escuro 1px + sombra sutil.
 * NÃO forja corações/rupias — mapeia estatísticas reais do GameState (research §2).
 */
export interface HudBadge {
  /** Estatística real do jogo. */
  stat: HudStat;
  /** Forma leve do badge. */
  form: HudForm;
  /** Posição flutuante na cena. */
  anchor: HudAnchor;
}
