// ============================================================================
// Orquestrador: máquina de estados + loop principal. Liga overworld, diálogo,
// feed, feedback, HUD, alienação, cronômetro, pontuação e progressão de fase.
// ============================================================================

import "./styles.css";
import { applyAlienation } from "./alienation";
import { sfx } from "./audio";
import { alienationPenalty, CONFIG } from "./config";
import { loadLevel, loadManifest } from "./content";
import {
  alienationRatio,
  createState,
  type GameState,
  levelCleared,
  unlockNextLevel,
} from "./state";
import type { Judgment } from "./types";
import { createDeviceFrame } from "./ui/controls";
import { createDialogue, type DialogueView } from "./ui/dialogue";
import { createFeed } from "./ui/feed";
import { createFeedback } from "./ui/feedback";
import { buildHUD, updateHUD } from "./ui/hud";
import { INPUT_LABEL, isTouch } from "./ui/input-labels";
import { createOverworld } from "./ui/overworld";
import {
  gameOverScreen,
  levelSelectScreen,
  levelUpScreen,
  pauseMenuScreen,
  titleScreen,
  winScreen,
} from "./ui/screens";
import { clear, el } from "./util";

const app = document.getElementById("app");
if (!app) throw new Error('Elemento "#app" não encontrado no DOM.');
const state: GameState = createState();
const overworld = createOverworld();

// ---- montagem do palco (proporção 3:2, estilo GBA) ----
const stage = el("div", { class: "stage" });
const layer = el("div", { style: "position:absolute;inset:0" }); // onde as telas entram
const prompt = el("div", { class: "textbox", style: "display:none" }); // dica "investigar"
const hud = buildHUD();
const pauseLayer = el("div", { class: "pause-layer", style: "display:none" }); // overlay ESC
stage.append(overworld.canvas, layer, hud, prompt, pauseLayer);
app.append(createDeviceFrame(stage));

let dialogue: DialogueView | null = null;
let lastT = performance.now();
let maxLevels: number = CONFIG.lastLevel;
let paused = false; // ESC pausa o jogo durante a jogabilidade ativa

// ---------------------------------------------------------------------------
// Entrada do teclado
// ---------------------------------------------------------------------------
const keys = new Set<string>();
const MOVE = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyW", "KeyA", "KeyS", "KeyD"];
const ACTION = ["Space", "Enter", "KeyE"];

const ACTION_SCREENS: GameState["screen"][] = ["title", "levelup", "gameover", "win"];

window.addEventListener("keydown", (e) => {
  if (e.code === "Escape" && !e.repeat) {
    e.preventDefault();
    if (isTouch && ACTION_SCREENS.includes(state.screen)) {
      onAction();
    } else {
      togglePause();
    }
    return;
  }
  if (MOVE.includes(e.code) || ACTION.includes(e.code)) e.preventDefault();
  if (MOVE.includes(e.code)) keys.add(e.code);
  if (ACTION.includes(e.code) && !e.repeat) onAction();
});
window.addEventListener("keyup", (e) => keys.delete(e.code));

/** A tecla de ação (ESPAÇO) faz coisas diferentes conforme a tela. */
function onAction(): void {
  switch (state.screen) {
    case "title":
      showLevelSelect();
      break;
    case "levelselect":
      // Seleção é por clique; ESPAÇO não faz nada aqui.
      break;
    case "gameover":
    case "win":
      showLevelSelect();
      break;
    case "levelup":
      showLevelSelect();
      break;
    case "overworld": {
      const pair = overworld.nearestInteractable(state.solvedPairs);
      if (pair !== null) startInteraction(pair);
      break;
    }
    case "dialogue":
      dialogue?.advance();
      break;
    // feed/feedback usam os botões na tela
  }
}

// ---------------------------------------------------------------------------
// Pausa (ESC): overlay com Continuar / Reiniciar / Sair
// ---------------------------------------------------------------------------
const PAUSABLE = ["overworld", "dialogue", "feed", "feedback"];

function togglePause(): void {
  if (paused) {
    closePause();
  } else if (PAUSABLE.includes(state.screen)) {
    openPause();
  }
}

function openPause(): void {
  paused = true;
  clear(pauseLayer);
  pauseLayer.append(
    pauseMenuScreen(closePause, restartLevel, () => {
      paused = false;
      clear(pauseLayer);
      pauseLayer.style.display = "none";
      void showLevelSelect();
    }),
  );
  pauseLayer.style.display = "flex";
}

function closePause(): void {
  paused = false;
  clear(pauseLayer);
  pauseLayer.style.display = "none";
}

/** Reinicia a fase atual do zero (mesma fase, score/tempo/alienação resetados). */
async function restartLevel(): Promise<void> {
  paused = false;
  clear(pauseLayer);
  pauseLayer.style.display = "none";
  await startLevel(state.level);
}

// ---------------------------------------------------------------------------
// Transições de tela
// ---------------------------------------------------------------------------
function setScreen(screen: GameState["screen"], content?: HTMLElement): void {
  state.screen = screen;
  clear(layer);
  if (content) layer.append(content);
  // overworld visível durante exploração E diálogo (caixa sobreposta ao cenário)
  const showWorld = screen === "overworld" || screen === "dialogue";
  overworld.canvas.style.display = showWorld ? "block" : "none";
  prompt.style.display = "none";
  const showHud = ["overworld", "dialogue", "feed", "feedback"].includes(screen);
  hud.style.display = showHud ? "flex" : "none";
}

/** Carrega o manifest e mostra a tela de seleção de fases. */
async function showLevelSelect(): Promise<void> {
  // Mantém unlockedLevel do estado anterior (persistido em localStorage).
  const unlocked = state.unlockedLevel;
  // Reseta o estado de jogo, mas preserva o progresso de desbloqueio.
  Object.assign(state, createState());
  state.unlockedLevel = unlocked;

  state.screen = "levelselect";
  clear(layer);
  overworld.canvas.style.display = "none";
  hud.style.display = "none";
  prompt.style.display = "none";
  layer.append(
    el("div", { class: "panel" }, [
      el("div", { class: "bigscreen" }, [el("p", {}, ["Carregando…"])]),
    ]),
  );
  const manifest = await loadManifest();
  maxLevels = Math.min(CONFIG.lastLevel, Math.max(...manifest.levels.map((l) => l.level)));
  setScreen(
    "levelselect",
    levelSelectScreen(state.unlockedLevel, maxLevels, startLevel, () =>
      setScreen("title", titleScreen(showLevelSelect)),
    ),
  );
}

/** Inicia uma fase a partir da seleção: reseta pontuação/tempo/alienação. */
async function startLevel(level: number): Promise<void> {
  state.level = level;
  state.score = 0;
  state.alienation = 0;
  state.timeLeft = CONFIG.timerStart;
  state.solvedPairs = new Set();
  state.lupeUsedThisLevel = false;
  state.lupeHintShown = false;
  state.levelChallenges = await loadLevel(level);
  overworld.setLevel(level, state.levelChallenges);
  setScreen("overworld");
}

function startInteraction(pair: number): void {
  const challenge = state.levelChallenges.find((c) => c.pair === pair) ?? null;
  if (!challenge) return;
  state.current = challenge;
  sfx.interact();
  dialogue = createDialogue(challenge, () => {
    dialogue = null;
    setScreen(
      "feed",
      createFeed(
        challenge,
        judge,
        state.lupeUsedThisLevel,
        () => {
          state.lupeUsedThisLevel = true;
        },
        state.lupeHintShown,
        () => {
          state.lupeHintShown = true;
        },
      ),
    );
  });
  setScreen("dialogue", dialogue.element);
}

/**
 * O jogador classificou o post em duas dimensões (IA/real + prejudicial).
 * Aplica pontos/alienação e mostra feedback com ambos os resultados.
 */
function judge(judgment: Judgment): void {
  const c = state.current;
  if (!c) throw new Error("judge() chamado sem challenge ativo.");
  const aiCorrect = judgment.saidAI === c.meta.isAI;
  const prejudicialCorrect = judgment.reportedPrejudicial === c.meta.isPrejudicial;
  state.lastCorrect = aiCorrect;
  state.lastPrejudicialCorrect = prejudicialCorrect;

  // Pontuação e bônus acumulam por dimensão acertada.
  if (aiCorrect) {
    state.score += CONFIG.pointsPerCorrect;
    state.timeLeft += CONFIG.timeBonusPerCorrect;
    state.alienation = Math.max(0, state.alienation - CONFIG.alienationReducedOnCorrect);
  } else {
    state.alienation = Math.min(
      CONFIG.alienationMax,
      state.alienation + alienationPenalty(state.level),
    );
  }
  if (prejudicialCorrect) {
    state.score += CONFIG.pointsPerPrejudicialCorrect;
    state.timeLeft += CONFIG.timeBonusPerPrejudicialCorrect;
    state.alienation = Math.max(0, state.alienation - CONFIG.alienationReducedOnPrejudicialCorrect);
  } else {
    state.alienation = Math.min(
      CONFIG.alienationMax,
      state.alienation + alienationPenalty(state.level),
    );
  }

  // Par só é resolvido se ambas as dimensões estiverem corretas.
  if (aiCorrect && prejudicialCorrect) {
    state.solvedPairs.add(c.pair);
    sfx.correct();
  } else {
    sfx.wrong();
  }
  setScreen("feedback", createFeedback(c, aiCorrect, prejudicialCorrect, afterFeedback));
}

function afterFeedback(): void {
  state.current = null;
  if (levelCleared(state)) {
    unlockNextLevel(state);
    if (state.level >= maxLevels) setScreen("win", winScreen(state.score, showLevelSelect));
    else setScreen("levelup", levelUpScreen(state.level + 1, showLevelSelect));
  } else {
    setScreen("overworld"); // par errado continua discutindo: dá pra tentar de novo
  }
}

// ---------------------------------------------------------------------------
// Loop principal
// ---------------------------------------------------------------------------
function loop(now: number): void {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;

  // Pausa: congela timer, movimento e atualizações — só o overlay é visível.
  if (paused) {
    requestAnimationFrame(loop);
    return;
  }

  const active = ["overworld", "dialogue", "feed", "feedback"].includes(state.screen);
  // O tempo só corre na pressão da decisão (overworld + feed). Durante a
  // LEITURA (diálogo/feedback) o relógio pausa — CLT: não pressionar o estudo.
  const timerRuns = state.screen === "overworld" || state.screen === "feed";

  if (active && timerRuns) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      setScreen("gameover", gameOverScreen("time", state.score, showLevelSelect));
    }
  }
  if (active && state.alienation >= CONFIG.alienationMax && state.screen !== "feedback") {
    setScreen("gameover", gameOverScreen("alien", state.score, showLevelSelect));
  }

  if (state.screen === "overworld") {
    overworld.update(keys);
    overworld.render(state.solvedPairs);
    const pair = overworld.nearestInteractable(state.solvedPairs);
    if (pair !== null) {
      prompt.style.display = "block";
      prompt.innerHTML = `<span class="speaker">CHEGUE PERTO</span>Aperte <b>${INPUT_LABEL.action}</b> para investigar a discussão.`;
    } else {
      prompt.style.display = "none";
    }
  } else if (state.screen === "dialogue") {
    // Mantém o cenário visível (sem movimento) durante o diálogo.
    overworld.render(state.solvedPairs);
  }

  applyAlienation(alienationRatio(state));
  if (active) updateHUD(state);
  requestAnimationFrame(loop);
}

// ---------------------------------------------------------------------------
// Início
// ---------------------------------------------------------------------------
setScreen("title", titleScreen(showLevelSelect));
requestAnimationFrame(loop);
