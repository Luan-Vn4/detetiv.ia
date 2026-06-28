// ============================================================================
// Estado global do jogo + transições. Mantido simples e centralizado.
// ============================================================================

import { CONFIG } from "./config";
import type { Challenge, Screen } from "./types";

export interface GameState {
  screen: Screen;
  level: number;
  score: number;
  alienation: number; // 0..100
  timeLeft: number; // segundos (cronômetro contínuo)
  levelChallenges: Challenge[]; // desafios do nível atual
  solvedPairs: Set<number>; // pares já resolvidos no nível atual
  current: Challenge | null; // par em interação no momento
  lastCorrect: boolean | null; // resultado do último julgamento (p/ feedback)
}

export function createState(): GameState {
  return {
    screen: "title",
    level: CONFIG.firstLevel,
    score: 0,
    alienation: 0,
    timeLeft: CONFIG.timerStart,
    levelChallenges: [],
    solvedPairs: new Set(),
    current: null,
    lastCorrect: null,
  };
}

/** Nível de alienação normalizado 0..1 (usado pelos efeitos visuais). */
export function alienationRatio(s: GameState): number {
  return Math.min(1, Math.max(0, s.alienation / CONFIG.alienationMax));
}

/** O nível atual terminou quando todos os pares foram resolvidos. */
export function levelCleared(s: GameState): boolean {
  return s.levelChallenges.length > 0 && s.solvedPairs.size >= s.levelChallenges.length;
}
