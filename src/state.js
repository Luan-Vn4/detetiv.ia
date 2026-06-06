// ============================================================================
// Estado global do jogo + transições. Mantido simples e centralizado.
// ============================================================================
import { CONFIG } from "./config";
export function createState() {
    return {
        screen: "title",
        level: CONFIG.firstLevel,
        score: 0,
        alienation: 0,
        timeLeft: CONFIG.timerStart,
        levelChallenges: [],
        solvedPairs: new Set(),
        current: null,
        lastCorrect: null
    };
}
/** Nível de alienação normalizado 0..1 (usado pelos efeitos visuais). */
export function alienationRatio(s) {
    return Math.min(1, Math.max(0, s.alienation / CONFIG.alienationMax));
}
/** O nível atual terminou quando todos os pares foram resolvidos. */
export function levelCleared(s) {
    return s.levelChallenges.length > 0 && s.solvedPairs.size >= s.levelChallenges.length;
}
