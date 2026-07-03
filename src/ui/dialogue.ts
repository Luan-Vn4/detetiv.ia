// ============================================================================
// Fase de DIÁLOGO: caixa de texto sobreposta ao overworld (sem tela cheia).
// Os NPCs continuam visíveis no cenário; apenas a caixa de diálogo aparece
// na parte inferior. Avança com ESPAÇO/clique.
// ============================================================================

import type { Challenge } from "../types";
import { el } from "../util";
import { INPUT_LABEL } from "./input-labels";

export interface DialogueView {
  element: HTMLElement;
  advance(): void; // chamado pelo botão de interação (ESPAÇO) — main encaminha
}

export function createDialogue(challenge: Challenge, onDone: () => void): DialogueView {
  let i = 0;
  const lines = challenge.conversation;

  const speaker = el("span", { class: "speaker" });
  const body = el("span", {});
  const box = el("div", { class: "textbox" }, [
    speaker,
    body,
    el("span", { class: "hint" }, [`${INPUT_LABEL.action} ▶`]),
  ]);

  function paint(): void {
    const line = lines[i];
    speaker.textContent = line.character === "1" ? "ESTRANHO 1" : "ESTRANHO 2";
    body.textContent = line.text;
  }

  function advance(): void {
    i++;
    if (i >= lines.length) onDone();
    else paint();
  }

  box.addEventListener("click", advance);
  paint();

  return { element: box, advance };
}
