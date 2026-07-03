// ============================================================================
// Registro de cenários: vincula cada nível (1–6) ao seu cenário visual.
// overworld.ts consome este registro para selecionar o cenário ativo por nível.
// ============================================================================

import { createCafe } from "./cafe";
import { createCampus } from "./campus";
import { createCity } from "./city";
import { createMall } from "./mall";
import { createMetro } from "./metro";
import { createSquare } from "./square";
import type { Scenario } from "./types";

/**
 * Cria a lista de cenários fechando sobre o contexto de canvas.
 * Índice = nível - 1 (cenário 1 = Praça, cenário 2 = Centro, etc.).
 *
 * @param ctx - Contexto 2D do canvas do overworld.
 * @param W - Largura base do canvas (240).
 * @param H - Altura base do canvas (160).
 * @returns Lista de cenários na ordem dos níveis 1–6.
 */
export function createScenarios(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
): readonly Scenario[] {
  return [
    createSquare(ctx, W, H), // nível 1 — Praça
    createCity(ctx, W, H), // nível 2 — Centro da Cidade
    createMall(ctx, W, H), // nível 3 — Shopping
    createCafe(ctx, W, H), // nível 4 — Café
    createCampus(ctx, W, H), // nível 5 — Campus Universitário
    createMetro(ctx, W, H), // nível 6 — Metrô
  ];
}

/**
 * Seleciona o cenário para um nível, com clamp para evitar out-of-bounds.
 * @param scenarios - Lista de cenários (de createScenarios).
 * @param level - Nível desejado (1-based).
 * @returns Cenário ativo para o nível.
 */
export function scenarioForLevel(scenarios: readonly Scenario[], level: number): Scenario {
  const idx = Math.min(Math.max(0, level - 1), scenarios.length - 1);
  return scenarios[idx];
}
