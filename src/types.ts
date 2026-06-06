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
  /** true = imagem gerada por IA (resposta correta é "Denunciar"). */
  isAI: boolean;
  /** Nome do arquivo de imagem dentro da pasta (ex.: "image.svg"). */
  image: string;
  /** Veredito curto mostrado no feedback (1 frase). */
  verdict: string;
  /** Largura/altura natural da imagem em px (p/ posicionar os marcadores). */
  imageSize: [number, number];
  /** @ do "perfil" que postou (opcional, só estética do feed). */
  handle?: string;
  /** Legenda do post no feed (opcional). */
  caption?: string;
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
  | "overworld"
  | "dialogue"
  | "feed"
  | "feedback"
  | "levelup"
  | "gameover"
  | "win";
