// ============================================================================
// Fase de DIÁLOGO: o balão de introdução. Os dois estranhos discutem (texto do
// conversation.json) antes de o herói abrir o feed. Avança com ESPAÇO/clique.
// CLT (Coerência): cena enxuta — só os dois personagens e o balão.
// ============================================================================

import type { Challenge } from "../types";
import { el } from "../util";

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
    el("span", { class: "hint" }, ["ESPAÇO ▶"]),
  ]);

  const left = el("div", { class: "hero-emoji", style: "position:absolute;left:18%;bottom:34%;" }, [
    "🧑‍🦱",
  ]);
  const right = el(
    "div",
    { class: "hero-emoji", style: "position:absolute;right:18%;bottom:34%;transform:scaleX(-1)" },
    ["🧔"],
  );

  const panel = el(
    "div",
    { class: "panel", style: "background:linear-gradient(180deg,#a8d8a0,#8cc888)" },
    [
      el(
        "div",
        {
          style:
            "font-family:'Press Start 2P';font-size:14px;color:#38566a;position:absolute;top:14%",
        },
        ["Dois estranhos discutindo…"],
      ),
      left,
      right,
      box,
    ],
  );

  function paint(): void {
    const line = lines[i];
    speaker.textContent = line.character === "1" ? "ESTRANHO 1" : "ESTRANHO 2";
    body.textContent = line.text;
    // destaca quem está falando
    left.style.opacity = line.character === "1" ? "1" : "0.45";
    right.style.opacity = line.character === "2" ? "1" : "0.45";
  }

  function advance(): void {
    i++;
    if (i >= lines.length) onDone();
    else paint();
  }

  panel.addEventListener("click", advance);
  paint();

  return { element: panel, advance };
}
