// ============================================================================
// Estado global do jogo + transições. Mantido simples e centralizado.
// ============================================================================

import { CONFIG, DEBUG } from "./config";
import type { Challenge, Screen } from "./types";

const STORAGE_KEY = "detetiv.ia.unlockedLevel";

/** Lê o nível máximo desbloqueado do localStorage (padrão: 1). */
function loadUnlockedLevel(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return 1;
    const n = Number.parseInt(raw, 10);
    return Number.isFinite(n) && n >= 1 ? n : 1;
  } catch {
    return 1;
  }
}

/** Persiste o nível máximo desbloqueado no localStorage. */
function saveUnlockedLevel(level: number): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(level));
  } catch {
    // localStorage indisponível (modo privado, etc.) — ignora silenciosamente.
  }
}

export interface GameState {
  screen: Screen;
  level: number;
  score: number;
  alienation: number; // 0..100
  timeLeft: number; // segundos (cronômetro contínuo)
  levelChallenges: Challenge[]; // desafios do nível atual
  solvedPairs: Set<number>; // pares já resolvidos no nível atual
  current: Challenge | null; // par em interação no momento
  lastCorrect: boolean | null; // resultado IA/real do último julgamento
  lastPrejudicialCorrect: boolean | null; // resultado prejudicial do último julgamento
  unlockedLevel: number; // nível máximo desbloqueado (persistido)
  lupeUsedThisLevel: boolean; // lupa já foi usada no nível atual
  lupeHintShown: boolean; // balão de dica da lupa já foi mostrado no nível atual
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
    lastPrejudicialCorrect: null,
    unlockedLevel: DEBUG ? CONFIG.lastLevel : loadUnlockedLevel(),
    lupeUsedThisLevel: false,
    lupeHintShown: false,
  };
}

/** Desbloqueia o próximo nível (se aplicável) e persiste. */
export function unlockNextLevel(state: GameState): void {
  const next = state.level + 1;
  if (next > state.unlockedLevel) {
    state.unlockedLevel = next;
    saveUnlockedLevel(next);
  }
}

/** Reseta o progresso (volta tudo ao nível 1). */
export function resetProgress(): void {
  saveUnlockedLevel(1);
}

/** Nível de alienação normalizado 0..1 (usado pelos efeitos visuais). */
export function alienationRatio(s: GameState): number {
  return Math.min(1, Math.max(0, s.alienation / CONFIG.alienationMax));
}

/** O nível atual terminou quando todos os pares foram resolvidos. */
export function levelCleared(s: GameState): boolean {
  return s.levelChallenges.length > 0 && s.solvedPairs.size >= s.levelChallenges.length;
}
