// ============================================================================
// Fase de FEEDBACK educativo (sempre imediato). Revela as pistas com marcadores
// posicionados EXATAMENTE em cima da região suspeita (Proximidade Espacial) e
// mostra a dica em texto curto junto do marcador, ao mesmo tempo que o veredito
// (Proximidade Temporal). Aparece tanto no acerto quanto no erro — o erro só
// adiciona alienação; a lição visual é a mesma.
// ============================================================================

import type { Challenge } from "../types";
import { el } from "../util";

export function createFeedback(
  challenge: Challenge,
  wasCorrect: boolean,
  onNext: () => void,
): HTMLElement {
  const m = challenge.meta;
  const [iw, ih] = m.imageSize;

  const imgWrap = el("div", { class: "feed-img-wrap", style: "width:min(40%,320px)" }, [
    el("img", { src: challenge.imageUrl, alt: "Imagem analisada" }),
  ]);

  // Marcadores colados nas coordenadas que denunciam a IA.
  for (const p of challenge.attentionPoints) {
    const left = (p.coordinate[0] / iw) * 100;
    const top = (p.coordinate[1] / ih) * 100;
    imgWrap.append(
      el("div", { class: "marker", style: `left:${left}%;top:${top}%` }, [
        el("div", { class: "ring" }),
        el("div", { class: "label" }, [p.message]),
      ]),
    );
  }

  const verdictText = m.isAI ? "ERA IA! 🤖" : "ERA REAL ✓";
  const banner = el("div", { class: `verdict ${wasCorrect ? "ok" : "no"}` }, [
    wasCorrect ? `BOA! ${verdictText}` : `OPA… ${verdictText}`,
  ]);

  const next = el("button", { class: "btn btn-next" }, [
    el("span", { class: "ico" }, ["▶"]),
    el("span", {}, ["Continuar"]),
  ]);
  next.addEventListener("click", onNext);

  return el("div", { class: "panel" }, [
    banner,
    el(
      "div",
      { style: "display:flex;gap:4%;align-items:center;justify-content:center;width:100%" },
      [
        imgWrap,
        el("div", { style: "display:flex;flex-direction:column;gap:12px;max-width:46%" }, [
          el("div", { class: "explain" }, [m.verdict]),
          next,
        ]),
      ],
    ),
  ]);
}
