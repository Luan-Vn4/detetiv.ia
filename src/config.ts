// ============================================================================
// Constantes de design reunidas num só lugar para você balancear o jogo
// facilmente, sem caçar números espalhados pelo código.
// ============================================================================

export const CONFIG = {
  // --- Tela (resolução base do GBA, escalada por inteiro) ---
  baseWidth: 240,
  baseHeight: 160,

  // --- Tempo ---
  timerStart: 60, // segundos no início (cronômetro contínuo entre fases)
  timeBonusPerCorrect: 15, // +15s a cada acerto

  // --- Pontuação ---
  pointsPerCorrect: 100,

  // --- Alienação (0 a 100). Sobe ao errar, desce ao acertar. Gradual. ---
  alienationMax: 100,
  // ganho de alienação por erro = base + (nível-1)*porNivel  (sobe mais rápido nos níveis altos)
  alienationOnWrongBase: 9,
  alienationOnWrongPerLevel: 4,
  alienationReducedOnCorrect: 7, // "limpar o feed" reduz a alienação

  // --- Dimensão "prejudicial" (segunda etapa do julgamento) ---
  // Pontos por acertar a dimensão prejudicial (além dos pontos de IA/real).
  pointsPerPrejudicialCorrect: 50,
  // Redução extra de alienação ao acertar a dimensão prejudicial.
  alienationReducedOnPrejudicialCorrect: 4,
  // Bônus de tempo ao acertar a dimensão prejudicial.
  timeBonusPerPrejudicialCorrect: 5,

  // --- Progressão de níveis ---
  firstLevel: 1,
  lastLevel: 6,
  // pares de NPCs por nível: nível 1 = 3, e +1 por nível até o 6 (=> 3,4,5,6,7,8)
  pairsForLevel: (level: number) => 2 + level,

  // --- Mundo (overworld) ---
  playerSpeed: 0.9, // px por frame na resolução base
  interactRadius: 22, // distância p/ poder conversar com um par

  // --- Lupa (ferramenta de inspeção, 1 uso por nível) ---
  lupeRevealMs: 2000, // tempo que a pista fica visível após acertar o clique
  lupeClickRadiusPx: 100, // raio de tolerância (em px da imagem natural)
} as const;

/** Flag de debug: true quando executado via `npm run dev:debug` (VITE_DEBUG=true). */
export const DEBUG: boolean = import.meta.env.VITE_DEBUG === "true";

/** Quanto de alienação um erro custa, escalando com o nível. */
export function alienationPenalty(level: number): number {
  return CONFIG.alienationOnWrongBase + (level - 1) * CONFIG.alienationOnWrongPerLevel;
}
