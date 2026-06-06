// ============================================================================
// Aplica a distorção da alienação de forma GRADUAL. Tudo é dirigido por uma
// única variável CSS (--alienation, 0..1), lida pelo styles.css. Assim o efeito
// nunca "estoura" de uma vez — ele cresce/diminui suavemente.
// ============================================================================

import { setAlienationHum } from "./audio";

export function applyAlienation(ratio: number): void {
  const r = Math.min(1, Math.max(0, ratio));
  // Curva suave: o efeito visual só fica forte na parte de cima da barra,
  // simulando o cérebro "se acostumando" devagar com os detalhes falsos.
  const eased = r * r;
  document.documentElement.style.setProperty("--alienation", eased.toFixed(3));
  setAlienationHum(r);
}
