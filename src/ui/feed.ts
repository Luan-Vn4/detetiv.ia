// ============================================================================
// Fase do FEED: rede social simulada (inspirada em TikTok/Instagram). Mostra UM
// post e a tarefa: decidir se é confiável (real) ou denunciar (IA).
// CLT: imagem e pergunta lado a lado (Proximidade Espacial + Temporal); botões
// com ícone + rótulo curto (Múltiplas Representações). Sem enfeites.
// ============================================================================

import type { Challenge } from "../types";
import { el } from "../util";

export function createFeed(challenge: Challenge, onChoose: (saidAI: boolean) => void): HTMLElement {
  const m = challenge.meta;
  const img = el("img", { src: challenge.imageUrl, alt: "Post a ser analisado" });

  const card = el("div", { class: "feed-card" }, [
    el("div", { class: "feed-head" }, [
      el("div", { class: "avatar" }),
      el("span", {}, [m.handle ?? "@perfil_qualquer"]),
    ]),
    el("div", { class: "feed-img-wrap" }, [img]),
    el("div", { class: "feed-caption" }, [m.caption ?? ""]),
  ]);

  const trust = el("button", { class: "btn btn-trust" }, [
    el("span", { class: "ico" }, ["👍"]),
    el("span", {}, ["Confiável (é real)"]),
  ]);
  const report = el("button", { class: "btn btn-report" }, [
    el("span", { class: "ico" }, ["🚩"]),
    el("span", {}, ["Denunciar (é IA)"]),
  ]);

  trust.addEventListener("click", () => onChoose(false));
  report.addEventListener("click", () => onChoose(true));

  const task = el("div", { class: "task" }, [
    el("h2", {}, ["Esta imagem é real ou foi gerada por IA?"]),
    trust,
    report,
  ]);

  return el("div", { class: "panel" }, [el("div", { class: "feed-layout" }, [card, task])]);
}
