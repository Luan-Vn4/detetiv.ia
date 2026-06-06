// ============================================================================
// Orquestrador: máquina de estados + loop principal. Liga overworld, diálogo,
// feed, feedback, HUD, alienação, cronômetro, pontuação e progressão de fase.
// ============================================================================
import "./styles.css";
import { CONFIG, alienationPenalty } from "./config";
import { createState, alienationRatio, levelCleared } from "./state";
import { loadLevel, loadManifest } from "./content";
import { applyAlienation } from "./alienation";
import { buildHUD, updateHUD } from "./ui/hud";
import { createOverworld } from "./ui/overworld";
import { createDialogue } from "./ui/dialogue";
import { createFeed } from "./ui/feed";
import { createFeedback } from "./ui/feedback";
import { titleScreen, levelUpScreen, gameOverScreen, winScreen } from "./ui/screens";
import { sfx } from "./audio";
import { el, clear } from "./util";
const app = document.getElementById("app");
const state = createState();
const overworld = createOverworld();
// ---- montagem do palco (proporção 3:2, estilo GBA) ----
const stage = el("div", { class: "stage" });
const layer = el("div", { style: "position:absolute;inset:0" }); // onde as telas entram
const prompt = el("div", { class: "textbox", style: "display:none" }); // dica "investigar"
const hud = buildHUD();
stage.append(overworld.canvas, layer, hud, prompt);
app.append(stage);
let dialogue = null;
let lastT = performance.now();
let maxLevels = CONFIG.lastLevel;
// ---------------------------------------------------------------------------
// Entrada do teclado
// ---------------------------------------------------------------------------
const keys = new Set();
const MOVE = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyW", "KeyA", "KeyS", "KeyD"];
const ACTION = ["Space", "Enter", "KeyE"];
window.addEventListener("keydown", (e) => {
    if (MOVE.includes(e.code) || ACTION.includes(e.code))
        e.preventDefault();
    if (MOVE.includes(e.code))
        keys.add(e.code);
    if (ACTION.includes(e.code) && !e.repeat)
        onAction();
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
/** A tecla de ação (ESPAÇO) faz coisas diferentes conforme a tela. */
function onAction() {
    switch (state.screen) {
        case "title":
        case "gameover":
        case "win":
            startGame();
            break;
        case "levelup":
            continueToNextLevel();
            break;
        case "overworld": {
            const pair = overworld.nearestInteractable(state.solvedPairs);
            if (pair !== null)
                startInteraction(pair);
            break;
        }
        case "dialogue":
            dialogue?.advance();
            break;
        // feed/feedback usam os botões na tela
    }
}
// ---------------------------------------------------------------------------
// Transições de tela
// ---------------------------------------------------------------------------
function setScreen(screen, content) {
    state.screen = screen;
    clear(layer);
    if (content)
        layer.append(content);
    // overworld e HUD só aparecem durante o jogo ativo
    const playing = screen === "overworld";
    overworld.canvas.style.display = playing ? "block" : "none";
    prompt.style.display = "none";
    const showHud = ["overworld", "dialogue", "feed", "feedback"].includes(screen);
    hud.style.display = showHud ? "flex" : "none";
}
async function startGame() {
    Object.assign(state, createState());
    // tela de carregamento neutra (não liga a lógica do overworld)
    state.screen = "title";
    clear(layer);
    overworld.canvas.style.display = "none";
    hud.style.display = "none";
    prompt.style.display = "none";
    layer.append(el("div", { class: "panel" }, [el("div", { class: "bigscreen" }, [el("p", {}, ["Carregando…"])])]));
    const manifest = await loadManifest();
    maxLevels = Math.min(CONFIG.lastLevel, Math.max(...manifest.levels.map((l) => l.level)));
    await enterLevel(state.level);
}
async function enterLevel(level) {
    state.level = level;
    state.levelChallenges = await loadLevel(level);
    state.solvedPairs = new Set();
    overworld.setLevel(level, state.levelChallenges);
    setScreen("overworld");
}
function startInteraction(pair) {
    const challenge = state.levelChallenges.find((c) => c.pair === pair) ?? null;
    if (!challenge)
        return;
    state.current = challenge;
    sfx.interact();
    dialogue = createDialogue(challenge, () => {
        dialogue = null;
        setScreen("feed", createFeed(challenge, judge));
    });
    setScreen("dialogue", dialogue.element);
}
/** O jogador classificou o post. Aplica pontos/alienação e mostra feedback. */
function judge(saidAI) {
    const c = state.current;
    const correct = saidAI === c.meta.isAI;
    state.lastCorrect = correct;
    if (correct) {
        state.score += CONFIG.pointsPerCorrect;
        state.timeLeft += CONFIG.timeBonusPerCorrect;
        state.alienation = Math.max(0, state.alienation - CONFIG.alienationReducedOnCorrect);
        state.solvedPairs.add(c.pair); // "limpa o feed": o par é resolvido
        sfx.correct();
    }
    else {
        // Aumento GRADUAL e escalado pela fase (não enche a barra de uma vez).
        state.alienation = Math.min(CONFIG.alienationMax, state.alienation + alienationPenalty(state.level));
        sfx.wrong();
    }
    setScreen("feedback", createFeedback(c, correct, afterFeedback));
}
function afterFeedback() {
    state.current = null;
    if (levelCleared(state)) {
        if (state.level >= maxLevels)
            setScreen("win", winScreen(state.score, startGame));
        else
            setScreen("levelup", levelUpScreen(state.level + 1, continueToNextLevel));
    }
    else {
        setScreen("overworld"); // par errado continua discutindo: dá pra tentar de novo
    }
}
function continueToNextLevel() {
    if (state.screen !== "levelup")
        return;
    // cronômetro continua (não reseta) — fica mais difícil, como pedido
    void enterLevel(state.level + 1);
}
// ---------------------------------------------------------------------------
// Loop principal
// ---------------------------------------------------------------------------
function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const active = ["overworld", "dialogue", "feed", "feedback"].includes(state.screen);
    // O tempo só corre na pressão da decisão (overworld + feed). Durante a
    // LEITURA (diálogo/feedback) o relógio pausa — CLT: não pressionar o estudo.
    const timerRuns = state.screen === "overworld" || state.screen === "feed";
    if (active && timerRuns) {
        state.timeLeft -= dt;
        if (state.timeLeft <= 0) {
            state.timeLeft = 0;
            setScreen("gameover", gameOverScreen("time", state.score, startGame));
        }
    }
    if (active && state.alienation >= CONFIG.alienationMax && state.screen !== "feedback") {
        setScreen("gameover", gameOverScreen("alien", state.score, startGame));
    }
    if (state.screen === "overworld") {
        overworld.update(keys);
        overworld.render(state.solvedPairs);
        const pair = overworld.nearestInteractable(state.solvedPairs);
        if (pair !== null) {
            prompt.style.display = "block";
            prompt.innerHTML = `<span class="speaker">CHEGUE PERTO</span>Aperte <b>ESPAÇO</b> para investigar a discussão.`;
        }
        else {
            prompt.style.display = "none";
        }
    }
    applyAlienation(alienationRatio(state));
    if (active)
        updateHUD(state);
    requestAnimationFrame(loop);
}
// ---------------------------------------------------------------------------
// Início
// ---------------------------------------------------------------------------
setScreen("title", titleScreen(startGame));
requestAnimationFrame(loop);
