// ============================================================================
// Moldura de dispositivo: TV bezel (desktop) / GameBoy com controles de toque
// (mobile). Envolve o palco existente sem alterar a lógica de entrada — os
// botões físicos despacham KeyboardEvents sintéticos para o window.
// ============================================================================

import { el } from "../util";

/** Dispara um keydown sintético para o código de tecla informado. */
function pressKey(code: string): void {
  window.dispatchEvent(new KeyboardEvent("keydown", { code, bubbles: true }));
}

/** Dispara um keyup sintético para o código de tecla informado. */
function releaseKey(code: string): void {
  window.dispatchEvent(new KeyboardEvent("keyup", { code, bubbles: true }));
}

/** Dispara um único keydown (botões de toque: A/B/Start). */
function tapKey(code: string): void {
  window.dispatchEvent(new KeyboardEvent("keydown", { code, bubbles: true }));
}

/**
 * Liga eventos de "segurar" (D-pad) num botão: pressiona no início do toque e
 * solta no fim. Suporta multitoque (segurar direção + tocar A simultaneamente).
 */
function bindHold(btn: HTMLElement, code: string): void {
  let pressed = false;

  const start = (e: Event): void => {
    e.preventDefault();
    if (pressed) return;
    pressed = true;
    pressKey(code);
    btn.classList.add("is-pressed");
  };
  const end = (e: Event): void => {
    e.preventDefault();
    if (!pressed) return;
    pressed = false;
    releaseKey(code);
    btn.classList.remove("is-pressed");
  };

  btn.addEventListener("touchstart", start, { passive: false });
  btn.addEventListener("touchend", end, { passive: false });
  btn.addEventListener("touchcancel", end, { passive: false });
  btn.addEventListener("mousedown", start);
  btn.addEventListener("mouseup", end);
  btn.addEventListener("mouseleave", end);
}

/** Liga eventos de toque único (A/B/Start): um keydown por toque. */
function bindTap(btn: HTMLElement, code: string): void {
  const tap = (e: Event): void => {
    e.preventDefault();
    tapKey(code);
    btn.classList.add("is-pressed");
    window.setTimeout(() => btn.classList.remove("is-pressed"), 100);
  };
  btn.addEventListener("touchstart", tap, { passive: false });
  btn.addEventListener("mousedown", tap);
}

/** Cria o D-pad (cruz) com 4 botões direcionais + núcleo central decorativo. */
function buildDpad(): HTMLElement {
  const dpad = el("div", { class: "dpad" });
  const up = el(
    "button",
    { type: "button", class: "dpad__btn dpad__btn--up", "aria-label": "Cima" },
    ["▲"],
  );
  const down = el(
    "button",
    { type: "button", class: "dpad__btn dpad__btn--down", "aria-label": "Baixo" },
    ["▼"],
  );
  const left = el(
    "button",
    { type: "button", class: "dpad__btn dpad__btn--left", "aria-label": "Esquerda" },
    ["◀"],
  );
  const right = el(
    "button",
    { type: "button", class: "dpad__btn dpad__btn--right", "aria-label": "Direita" },
    ["▶"],
  );
  bindHold(up, "ArrowUp");
  bindHold(down, "ArrowDown");
  bindHold(left, "ArrowLeft");
  bindHold(right, "ArrowRight");
  dpad.append(up, down, left, right, el("div", { class: "dpad__center" }));
  return dpad;
}

/** Cria os botões de ação A/B (girados ~25deg como no GameBoy real; B à esquerda de A). */
function buildActionButtons(): HTMLElement {
  const wrap = el("div", { class: "action-buttons" });
  const bBtn = el(
    "button",
    { type: "button", class: "btn-action btn-action--b", "aria-label": "Botão B" },
    ["B"],
  );
  const aBtn = el(
    "button",
    { type: "button", class: "btn-action btn-action--a", "aria-label": "Botão A" },
    ["A"],
  );
  bindTap(bBtn, "Escape");
  bindTap(aBtn, "Space");
  wrap.append(bBtn, aBtn);
  return wrap;
}

/** Cria o botão START (pílula) com rótulo abaixo. */
function buildStart(): HTMLElement {
  const wrap = el("div", { class: "start-wrap" });
  const btn = el("button", { type: "button", class: "btn-start", "aria-label": "Start" });
  bindTap(btn, "Escape");
  wrap.append(btn, el("span", { class: "btn-start__label" }, ["START"]));
  return wrap;
}

/**
 * Envolve o palco numa moldura de dispositivo: TV bezel no desktop, GameBoy
 * Advance horizontal (paisagem) com controles de toque no mobile. Devolve o
 * elemento `.device` pronto para anexar.
 *
 * O container `.device__controls` é plano (sem wrapper `.controls-top`): os
 * três grupos (D-pad, A/B, START) são posicionados absolutamente pelo CSS,
 * cada um num canto inferior do aparelho deitado — D-pad à esquerda, A/B à
 * direita, START ao centro.
 */
export function createDeviceFrame(stage: HTMLElement): HTMLElement {
  const screen = el("div", { class: "device__screen" });
  screen.append(stage);

  const controls = el("div", { class: "device__controls" });
  controls.append(buildDpad(), buildActionButtons(), buildStart());

  const device = el("div", { class: "device" });
  device.append(screen, controls);
  return device;
}
