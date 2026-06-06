// HUD persistente: tempo, pontos, nível e a Barra de Alienação.
// Ícone + texto curto (Múltiplas Representações). Sempre no mesmo lugar
// (carga extrínseca baixa: o jogador não precisa procurar a informação).
import { el } from "../util";
import { alienationRatio } from "../state";
export function buildHUD() {
    return el("div", { class: "hud", id: "hud" }, [
        el("span", { class: "chip", id: "hud-level" }, ["FASE 1"]),
        el("span", { class: "chip", id: "hud-time" }, ["⏱ 60"]),
        el("span", { class: "chip", id: "hud-score" }, ["★ 0"]),
        el("div", { class: "alien-wrap" }, [
            el("span", { class: "chip" }, ["ALIENAÇÃO"]),
            el("div", { class: "alien-bar" }, [el("div", { class: "alien-fill", id: "hud-alien" })])
        ])
    ]);
}
export function updateHUD(s) {
    const lvl = document.getElementById("hud-level");
    const time = document.getElementById("hud-time");
    const score = document.getElementById("hud-score");
    const alien = document.getElementById("hud-alien");
    if (lvl)
        lvl.textContent = `FASE ${s.level}`;
    if (time)
        time.textContent = `⏱ ${Math.max(0, Math.ceil(s.timeLeft))}`;
    if (score)
        score.textContent = `★ ${s.score}`;
    if (alien)
        alien.style.width = `${alienationRatio(s) * 100}%`;
}
