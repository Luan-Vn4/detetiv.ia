// ============================================================================
// HUD persistente: badges flutuantes desenhados DIRETAMENTE sobre a cena.
// Cada estatística real do jogo vira um widget leve — sem placa de fundo,
// só contorno escuro 1px + sombra sutil (contrato C5 / research §1, §2).
// NÃO forja corações/rupias: mapeia nível / tempo / pontos / alienação.
// Assinaturas buildHUD()/updateHUD(s) preservadas (contrato C8).
// ============================================================================

import type { GameState } from "../state";
import { alienationRatio } from "../state";
import type { HudBadge, HudStat } from "../types";
import { el } from "../util";

/** Visual associado a cada estatística exibida no HUD flutuante. */
interface BadgeVisual {
  /** Sufixo do id DOM (hud-<id>) usado por updateHUD. */
  id: string;
  /** Glifo do ícone, renderizado no disco circular via data-icon/::before. */
  icon: string;
  /** Texto inicial (sobrescrito por updateHUD no primeiro tick ativo). */
  initial: string;
}

/** Estatística -> visual. */
const VISUALS: Record<HudStat, BadgeVisual> = {
  level: { id: "hud-level", icon: "📍", initial: "FASE 1" },
  time: { id: "hud-time", icon: "⏱", initial: "60" },
  score: { id: "hud-score", icon: "★", initial: "0" },
  // A alienação usa o medidor próprio (slim-meter), não um badge de disco.
  alienation: { id: "hud-alien", icon: "", initial: "" },
};

/**
 * Especificação declarativa dos widgets flutuantes (entidade HudBadge).
 * Fonte da verdade para quais estatísticas aparecem, em que forma e âncora.
 */
const BADGES: readonly HudBadge[] = [
  { stat: "level", form: "circular-icon", anchor: "top-left" },
  { stat: "time", form: "circular-icon", anchor: "top-left" },
  { stat: "score", form: "circular-icon", anchor: "top-left" },
  { stat: "alienation", form: "slim-meter", anchor: "top-right" },
];

/** Badge de disco circular (ícone) + dígitos à deriva. */
function statBadge(stat: HudStat): HTMLElement {
  const v = VISUALS[stat];
  return el("span", { class: "badge", id: v.id, "data-icon": v.icon }, [v.initial]);
}

/** Medidor fino de alienação (gradiente roxo — identidade do jogo). */
function alienationMeter(): HTMLElement {
  return el("div", { class: "meter" }, [
    el("span", { class: "meter__label" }, ["ALIENAÇÃO"]),
    el("div", { class: "meter__track" }, [el("div", { class: "meter__fill", id: "hud-alien" })]),
  ]);
}

export function buildHUD(): HTMLElement {
  const cornerStats = BADGES.filter((b) => b.form === "circular-icon").map((b) => b.stat);
  return el("div", { class: "hud", id: "hud" }, [
    el("div", { class: "hud__corner hud__corner--left" }, cornerStats.map(statBadge)),
    el("div", { class: "hud__corner hud__corner--right" }, [alienationMeter()]),
  ]);
}

/** Atualiza apenas o texto/valor de cada widget (sem reconstruir o DOM). */
function setText(id: string, text: string): void {
  const node = document.getElementById(id);
  if (node) node.textContent = text;
}

export function updateHUD(s: GameState): void {
  setText("hud-level", `FASE ${s.level}`);
  setText("hud-time", String(Math.max(0, Math.ceil(s.timeLeft))));
  setText("hud-score", String(s.score));
  const alien = document.getElementById("hud-alien");
  if (alien) alien.style.width = `${alienationRatio(s) * 100}%`;
}
