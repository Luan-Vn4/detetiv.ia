// Telas de moldura: título, passagem de fase, fim de jogo e vitória.
// Texto curto e direto (Coerência): nada que não ajude a entender o estado.
import { el } from "../util";
export function titleScreen(onStart) {
    const panel = el("div", { class: "panel" }, [
        el("div", { class: "bigscreen" }, [
            el("div", { class: "hero-emoji" }, ["🦸"]),
            el("h1", {}, ["OLHO VIVO"]),
            el("p", {}, [
                "Você é o herói contra as fake news feitas por IA. Ande pela cidade, " +
                    "investigue as discussões e desmascare as imagens falsas antes que a " +
                    "ALIENAÇÃO tome conta."
            ]),
            el("p", { style: "font-size:0.8em;opacity:0.9" }, ["Setas/WASD: andar  •  ESPAÇO: investigar"]),
            el("div", { class: "start" }, ["▶ ESPAÇO PARA COMEÇAR"])
        ])
    ]);
    panel.addEventListener("click", onStart);
    return panel;
}
export function levelUpScreen(level, onContinue) {
    const panel = el("div", { class: "panel" }, [
        el("div", { class: "bigscreen" }, [
            el("h1", {}, ["BAIRRO LIMPO!"]),
            el("p", {}, [
                `Você acalmou todas as discussões deste lugar. A cidade fica mais difícil ` +
                    `a partir daqui: mais gente confusa e a alienação espalha mais rápido.`
            ]),
            el("p", { style: "font-family:'Press Start 2P';font-size:0.7em" }, [`SEGUINDO PARA A FASE ${level}`]),
            el("div", { class: "start" }, ["▶ ESPAÇO PARA CONTINUAR"])
        ])
    ]);
    panel.addEventListener("click", onContinue);
    return panel;
}
export function gameOverScreen(reason, score, onRetry) {
    const msg = reason === "alien"
        ? "A alienação tomou conta. Você parou de enxergar os detalhes falsos…"
        : "O tempo acabou. As fake news se espalharam rápido demais.";
    const panel = el("div", { class: "panel" }, [
        el("div", { class: "bigscreen" }, [
            el("h1", { style: "color:#ffcaca" }, ["FIM DE JOGO"]),
            el("p", {}, [msg]),
            el("p", { style: "font-family:'Press Start 2P';font-size:0.7em" }, [`PONTOS: ${score}`]),
            el("div", { class: "start" }, ["▶ ESPAÇO PARA TENTAR DE NOVO"])
        ])
    ]);
    panel.addEventListener("click", onRetry);
    return panel;
}
export function winScreen(score, onRetry) {
    const panel = el("div", { class: "panel" }, [
        el("div", { class: "bigscreen" }, [
            el("div", { class: "hero-emoji" }, ["🏆"]),
            el("h1", {}, ["CIDADE LÚCIDA!"]),
            el("p", {}, [
                "Você atravessou todos os bairros mantendo o olho vivo. A população " +
                    "aprendeu a duvidar e a checar antes de compartilhar."
            ]),
            el("p", { style: "font-family:'Press Start 2P';font-size:0.7em" }, [`PONTOS: ${score}`]),
            el("div", { class: "start" }, ["▶ ESPAÇO PARA JOGAR DE NOVO"])
        ])
    ]);
    panel.addEventListener("click", onRetry);
    return panel;
}
