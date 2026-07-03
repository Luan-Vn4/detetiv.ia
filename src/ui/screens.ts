// Telas de moldura: título, seleção de fase, menu de pausa, passagem de fase,
// fim de jogo e vitória. Texto curto e direto (Coerência).
// ============================================================================

import { el } from "../util";
import { INPUT_LABEL } from "./input-labels";

export function titleScreen(onStart: () => void): HTMLElement {
  // Tela de título: sem cartão de pergaminho — a arte de fundo (telhado à
  // noite com lua) fica visível. Título no topo (junto à lua), subtítulo e
  // prompt de início flutuando na base. Os demais menus continuam usando
  // .bigscreen; apenas o título usa .title-overlay transparente.
  const panel = el("div", { class: "panel panel--start" }, [
    el("div", { class: "title-overlay" }, [
      el("h1", { class: "title-overlay__title" }, ["Detetiv.ia"]),
      el("div", { class: "title-overlay__bottom" }, [
        el("p", { class: "title-overlay__subtitle" }, [
          "Você é uma detetive contra as fake news feitas por IA. Ande pela cidade, " +
            "investigue as discussões e desmascare as imagens falsas antes que a " +
            "ALIENAÇÃO tome conta.",
        ]),
        el("p", { class: "title-overlay__hint" }, [
          `${INPUT_LABEL.move}: andar  •  ${INPUT_LABEL.action}: investigar`,
        ]),
        el("div", { class: "start" }, [`▶ ${INPUT_LABEL.start} PARA COMEÇAR`]),
      ]),
    ]),
  ]);
  panel.addEventListener("click", onStart);
  return panel;
}

/**
 * Tela de seleção de fase: grade com os níveis disponíveis.
 * Níveis desbloqueados são clicáveis; bloqueados aparecem com opacidade reduzida.
 */
export function levelSelectScreen(
  unlockedLevel: number,
  maxLevels: number,
  onSelect: (level: number) => void,
  onBack: () => void,
): HTMLElement {
  const buttons: HTMLElement[] = [];
  for (let lvl = 1; lvl <= maxLevels; lvl++) {
    const locked = lvl > unlockedLevel;
    const btn = el("button", { class: `level-btn${locked ? " locked" : ""}` }, [
      el("span", { class: "level-num" }, [String(lvl)]),
      el("span", { class: "level-status" }, [locked ? "🔒" : "▶"]),
    ]);
    if (!locked) {
      btn.addEventListener("click", () => onSelect(lvl));
    }
    buttons.push(btn);
  }

  const panel = el("div", { class: "panel panel--menu" }, [
    el("div", { class: "bigscreen" }, [
      el("h1", {}, ["SELECIONE A FASE"]),
      el("div", { class: "level-grid" }, buttons),
      el("div", { class: "start", style: "margin-top:16px" }, ["◀ VOLTAR AO TÍTULO"]),
    ]),
  ]);
  // Botão "voltar" — clica no rodapé para retornar.
  const backBtn = panel.querySelector(".start");
  backBtn?.addEventListener("click", onBack);
  return panel;
}

/**
 * Menu de pausa (ESC): overlay com três opções — continuar, reiniciar a fase
 * atual ou voltar à seleção de fases.
 */
export function pauseMenuScreen(
  onResume: () => void,
  onRestart: () => void,
  onExit: () => void,
): HTMLElement {
  const overlay = el("div", { class: "pause-overlay" }, [
    el("div", { class: "pause-menu" }, [
      el("h2", {}, ["PAUSADO"]),
      el("button", { class: "pause-btn" }, ["▶ CONTINUAR"]),
      el("button", { class: "pause-btn" }, ["↻ REINICIAR"]),
      el("button", { class: "pause-btn pause-btn-exit" }, ["✕ SAIR"]),
    ]),
  ]);
  const buttons = overlay.querySelectorAll(".pause-btn");
  buttons[0]?.addEventListener("click", onResume);
  buttons[1]?.addEventListener("click", onRestart);
  buttons[2]?.addEventListener("click", onExit);
  return overlay;
}

export function levelUpScreen(level: number, onContinue: () => void): HTMLElement {
  const panel = el("div", { class: "panel panel--menu" }, [
    el("div", { class: "bigscreen" }, [
      el("h1", {}, ["BAIRRO LIMPO!"]),
      el("p", {}, [
        `Você acalmou todas as discussões deste lugar. A cidade fica mais difícil ` +
          `a partir daqui: mais gente confusa e a alienação espalha mais rápido.`,
      ]),
      el("p", { style: "font-family:'Press Start 2P';font-size:0.7em" }, [
        `FASE ${level - 1} CONCLUÍDA`,
      ]),
      el("div", { class: "start" }, [`▶ ${INPUT_LABEL.start} PARA CONTINUAR`]),
    ]),
  ]);
  panel.addEventListener("click", onContinue);
  return panel;
}

export function gameOverScreen(
  reason: "time" | "alien",
  score: number,
  onRetry: () => void,
): HTMLElement {
  const msg =
    reason === "alien"
      ? "A alienação tomou conta. Você parou de enxergar os detalhes falsos…"
      : "O tempo acabou. As fake news se espalharam rápido demais.";
  const panel = el("div", { class: "panel panel--menu" }, [
    el("div", { class: "bigscreen" }, [
      el("h1", { style: "color:var(--mc-red)" }, ["FIM DE JOGO"]),
      el("p", {}, [msg]),
      el("p", { style: "font-family:'Press Start 2P';font-size:0.7em" }, [`PONTOS: ${score}`]),
      el("div", { class: "start" }, [`▶ ${INPUT_LABEL.start} PARA VOLTAR`]),
    ]),
  ]);
  panel.addEventListener("click", onRetry);
  return panel;
}

export function winScreen(score: number, onRetry: () => void): HTMLElement {
  const panel = el("div", { class: "panel panel--menu" }, [
    el("div", { class: "bigscreen" }, [
      el("h1", {}, ["CIDADE LÚCIDA!"]),
      el("p", {}, [
        "Você atravessou todos os bairros mantendo o olho vivo. A população " +
          "aprendeu a duvidar e a checar antes de compartilhar.",
      ]),
      el("p", { style: "font-family:'Press Start 2P';font-size:0.7em" }, [`PONTOS: ${score}`]),
      el("div", { class: "start" }, [`▶ ${INPUT_LABEL.start} PARA VOLTAR`]),
    ]),
  ]);
  panel.addEventListener("click", onRetry);
  return panel;
}
