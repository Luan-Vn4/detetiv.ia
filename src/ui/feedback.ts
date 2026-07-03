// ============================================================================
// Fase de FEEDBACK educativo (sempre imediato). Mostra dois vereditos:
// 1. Dimensão IA/real — acertou se a imagem é IA ou não?
// 2. Dimensão prejudicial — acertou se o post é prejudicial?
// Revela as pistas com marcadores posicionados EXATAMENTE em cima da região
// suspeita (Proximidade Espacial) e mostra a dica curta junto ao marcador,
// ao mesmo tempo que o veredito (Proximidade Temporal).
// ============================================================================

import type { Challenge } from "../types";
import { el } from "../util";

export function createFeedback(
  challenge: Challenge,
  wasCorrect: boolean, // correção da dimensão IA/real
  prejudicialCorrect: boolean, // correção da dimensão prejudicial
  onNext: () => void,
): HTMLElement {
  const m = challenge.meta;
  const [iw, ih] = m.imageSize;

  // ---- Imagem com marcadores nas pistas de IA ----
  const imgWrap = el("div", { class: "feed-img-wrap", style: "width:min(40%,320px)" }, [
    el("img", { src: challenge.imageUrl, alt: "Imagem analisada" }),
  ]);

  // Marcadores colados nas coordenadas que denunciam a IA.
  for (const p of challenge.attentionPoints) {
    const left = (p.coordinate[0] / iw) * 100;
    const top = (p.coordinate[1] / ih) * 100;
    imgWrap.append(
      el("div", { class: "marker", style: `left:${left}%;top:${top}%`, tabindex: "0" }, [
        el("div", { class: "ring" }),
        el("div", { class: "label" }, [p.message]),
      ]),
    );
  }

  // ---- Veredito combinado (mega banner) ----
  const bothCorrect = wasCorrect && prejudicialCorrect;
  const bothWrong = !wasCorrect && !prejudicialCorrect;
  const megaClass = bothCorrect ? "ok" : bothWrong ? "no" : "partial";
  const megaText = bothCorrect
    ? "PERFEITO!"
    : bothWrong
      ? "ERROU TUDO..."
      : wasCorrect
        ? "QUASE LÁ!"
        : "ATENÇÃO!";
  const megaBanner = el("div", { class: `verdict ${megaClass}` }, [megaText]);

  // ---- Veredito dimensão IA/real ----
  const aiVerdictText = m.isAI ? "ERA IA! 🤖" : "ERA REAL ✓";
  const aiBanner = el("div", { class: `verdict ${wasCorrect ? "ok" : "no"} verdict-small` }, [
    wasCorrect ? `✓ ${aiVerdictText}` : `✕ ${aiVerdictText}`,
  ]);

  // ---- Veredito dimensão prejudicial ----
  const prejudicialVerdictText = m.isPrejudicial ? "ERA PREJUDICIAL 🚩" : "NÃO ERA PREJUDICIAL ✓";
  const prejudicialBanner = el(
    "div",
    { class: `verdict ${prejudicialCorrect ? "ok" : "no"} verdict-small` },
    [prejudicialCorrect ? `✓ ${prejudicialVerdictText}` : `✕ ${prejudicialVerdictText}`],
  );

  // ---- Container dos vereditos duplos ----
  const verdictDual = el("div", { class: "verdict-dual" }, [aiBanner, prejudicialBanner]);

  // ---- Explicações ----
  const explanations = el("div", { style: "display:flex;flex-direction:column;gap:8px" }, []);
  explanations.append(el("div", { class: "explain" }, [`IA/Real: ${m.verdict}`]));
  if (m.prejudicialVerdict) {
    explanations.append(el("div", { class: "explain" }, [`Prejudicial: ${m.prejudicialVerdict}`]));
  }

  // ---- Botão continuar ----
  const next = el("button", { class: "btn btn-next" }, [
    el("span", { class: "ico" }, ["▶"]),
    el("span", {}, ["Continuar"]),
  ]);
  next.addEventListener("click", onNext);

  return el("div", { class: "panel" }, [
    megaBanner,
    verdictDual,
    el(
      "div",
      { style: "display:flex;gap:4%;align-items:center;justify-content:center;width:100%" },
      [
        imgWrap,
        el("div", { style: "display:flex;flex-direction:column;gap:12px;max-width:46%" }, [
          explanations,
          next,
        ]),
      ],
    ),
  ]);
}
