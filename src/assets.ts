// ============================================================================
// Carregador de sprites/tiles (assets) do jogo.
// Fornece funções para carregar imagens, fatiar spritesheets e registrar
// ArtAssets em cache. Não contém lógica de renderização — apenas carregamento.
// ============================================================================

import type { ArtAsset, AssetLicense, Frame } from "./types";

/**
 * Entrada de manifesto para pré-carregamento de assets.
 * Define os metadados necessários para carregar e registrar um ArtAsset.
 */
export interface PreloadEntry {
  /** Identificador lógico único do asset (ex.: "hero_walk", "tileset_ground"). */
  id: string;
  /** Caminho da URL sob public/assets/. */
  url: string;
  /** Licença do asset; deve ser "CC0" ou "CC-BY" (contrato C1 / FR-008). */
  license: AssetLicense;
  /** Atribuição do autor + URL de origem (registrado em LICENSE-ASSETS.txt). */
  attribution: string;
  /** Largura lógica de um quadro em px (16 para personagens e tiles). */
  frameWidth: number;
  /** Altura lógica de um quadro em px. */
  frameHeight: number;
}

/** Registro em memória de ArtAssets carregados. */
const registry = new Map<string, ArtAsset>();

/**
 * Carrega uma imagem de uma URL e retorna um HTMLImageElement resolvido.
 *
 * @param url - Caminho da URL da imagem a ser carregada.
 * @returns Promise que resolve com a imagem carregada.
 * @throws Error se o carregamento falhar.
 */
export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      reject(new Error(`Falha ao carregar imagem: ${url}`));
    };
    img.src = url;
  });
}

/**
 * Fatia uma spritesheet em uma matriz de retângulos de origem (Frame).
 * Deriva o número de colunas e linhas a partir das dimensões da imagem
 * e do tamanho do quadro especificado.
 *
 * @param img - Imagem da spritesheet carregada.
 * @param frameW - Largura lógica do quadro em px.
 * @param frameH - Altura lógica do quadro em px.
 * @returns Matriz 2D de Frames (linhas × colunas).
 * @throws Error se as dimensões não forem divisíveis pelo tamanho do quadro.
 */
export function sliceSheet(img: HTMLImageElement, frameW: number, frameH: number): Frame[][] {
  const cols = Math.floor(img.width / frameW);
  const rows = Math.floor(img.height / frameH);

  // Valida se as dimensões são divisíveis pelo tamanho do quadro.
  if (img.width % frameW !== 0 || img.height % frameH !== 0) {
    throw new Error(
      `Dimensões da spritesheet (${img.width}×${img.height}) ` +
        `não são divisíveis pelo tamanho do quadro (${frameW}×${frameH})`,
    );
  }

  const frames: Frame[][] = [];
  for (let row = 0; row < rows; row++) {
    const rowFrames: Frame[] = [];
    for (let col = 0; col < cols; col++) {
      rowFrames.push({
        sx: col * frameW,
        sy: row * frameH,
        sw: frameW,
        sh: frameH,
      });
    }
    frames.push(rowFrames);
  }

  return frames;
}

/**
 * Retorna um ArtAsset do registro em cache.
 *
 * @param id - Identificador lógico do asset.
 * @returns O ArtAsset registrado.
 * @throws Error se o asset não estiver registrado.
 */
export function getAsset(id: string): ArtAsset {
  const asset = registry.get(id);
  if (!asset) {
    throw new Error(`Asset não encontrado no registro: ${id}`);
  }
  return asset;
}

/**
 * Verifica se um ArtAsset está registrado em cache.
 *
 * @param id - Identificador lógico do asset.
 * @returns `true` se o asset estiver registrado, `false` caso contrário.
 */
export function hasAsset(id: string): boolean {
  return registry.has(id);
}

/**
 * Pré-carrega um conjunto de assets, carregando as imagens, construindo
 * os objetos ArtAsset e registrando-os em cache. Seguro para ser chamado
 * uma vez na inicialização do jogo.
 *
 * @param entries - Lista de entradas de manifesto a serem carregadas.
 * @throws Error se uma licença inválida for encontrada ou se o carregamento falhar.
 */
export async function preloadAssets(entries: readonly PreloadEntry[]): Promise<void> {
  for (const entry of entries) {
    // Valida se a licença é permitida (contrato C1 / FR-008).
    if (entry.license !== "CC0" && entry.license !== "CC-BY") {
      throw new Error(
        `Licença inválida para asset "${entry.id}": ${entry.license} ` +
          `(deve ser "CC0" ou "CC-BY")`,
      );
    }

    const sheetImage = await loadImage(entry.url);

    const asset: ArtAsset = {
      id: entry.id,
      url: entry.url,
      license: entry.license,
      attribution: entry.attribution,
      frameWidth: entry.frameWidth,
      frameHeight: entry.frameHeight,
      sheetImage,
    };

    registry.set(entry.id, asset);
  }
}

// ============================================================================
// Contrato de desenho (draw-time contract)
//
// TODO: Todo local de renderização que desenhe assets deste módulo DEVE
// definir `ctx.imageSmoothingEnabled = false` antes de desenhar, para
// garantir escala nearest-neighbor nítida (contratos C2/C1, FR-009).
//
// Exemplo:
//   ctx.imageSmoothingEnabled = false;
//   ctx.drawImage(asset.sheetImage, frame.sx, frame.sy, frame.sw, frame.sh, ...);
// ============================================================================
