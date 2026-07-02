// ============================================================================
// Fase do FEED: rede social simulada dentro de um celular pixel-art.
// Fluxo de dois passos:
//   Passo 1: "O que você acha deste post?" → Real | Gerado por IA
//   Passo 2: "Acha que este post é prejudicial?" → Sim, denunciar | Não
// Depois chama onChoose com o Judgment completo (saidAI + reportedPrejudicial).
// ============================================================================

import type { Challenge, Judgment } from "../types";
import { el } from "../util";

/** Gera um número aleatório decorativo (likes/comentários). */
function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Cor de fundo do avatar baseada no handle (hash simples → cor). */
function avatarColor(handle: string): string {
  const colors = ["#c0392b", "#2f4ea0", "#3e8e2e", "#c89734", "#8a4ab8", "#e0584a"];
  let hash = 0;
  for (let i = 0; i < handle.length; i++) {
    hash = (hash * 31 + handle.charCodeAt(i)) >>> 0;
  }
  return colors[hash % colors.length] ?? "#c89734";
}

/** Primeira letra do handle (ou "A" se vazio). */
function avatarLetter(handle: string): string {
  const clean = handle.replace(/^@/, "").trim();
  if (clean.length === 0) return "A";
  return clean.charAt(0).toUpperCase();
}

export function createFeed(
  challenge: Challenge,
  onChoose: (judgment: Judgment) => void,
): HTMLElement {
  const m = challenge.meta;
  const handle = m.handle ?? "@perfil_qualquer";
  const likes = randInt(12, 999);
  const comments = randInt(0, 99);
  const minutes = randInt(1, 59);

  // ---- Cabeçalho do post (avatar + nome + @handle + timestamp) ----
  const postHeader = el("div", { class: "post-header" }, [
    el("div", { class: "post-avatar", style: `background:${avatarColor(handle)}` }, [
      avatarLetter(handle),
    ]),
    el("div", { class: "post-userinfo" }, [
      el("span", { class: "post-name" }, [handle.replace(/^@/, "")]),
      el("span", { class: "post-handle" }, [`${handle} • ${minutes} min`]),
    ]),
  ]);

  // ---- Imagem do post ----
  const postImage = el("div", { class: "post-image-wrap" }, [
    el("img", { src: challenge.imageUrl, alt: "Post a ser analisado" }),
  ]);

  // ---- Barra de engajamento (decorativa) ----
  const engagement = el("div", { class: "post-engagement" }, [
    el("span", {}, [`♥ ${likes}`]),
    el("span", {}, [`💬 ${comments}`]),
  ]);

  // ---- Cartão do post (cabeçalho + legenda + imagem + engajamento) ----
  const postCard = el("div", { class: "post-card" }, [
    postHeader,
    el("div", { class: "post-caption" }, [m.caption ?? ""]),
    postImage,
    engagement,
  ]);

  // ---- Área de ações (passo 1 → passo 2) ----
  const actions = el("div", { class: "post-actions" }, []);

  let saidAI = false;

  /** Constrói os botões do passo 1 (Real vs IA). */
  function renderStep1(): void {
    actions.replaceChildren(
      el("div", { class: "post-question" }, ["O QUE VOCÊ ACHA?"]),
      el("button", { class: "btn btn-real" }, [
        el("span", { class: "ico" }, ["✓"]),
        el("span", { class: "btn-label" }, ["Real"]),
        el("span", { class: "btn-sub" }, ["Parece legítimo"]),
      ]),
      el("button", { class: "btn btn-ai" }, [
        el("span", { class: "ico" }, ["🤖"]),
        el("span", { class: "btn-label" }, ["Gerado por IA"]),
        el("span", { class: "btn-sub" }, ["Parece falso"]),
      ]),
    );
    const [btnReal, btnAI] = actions.querySelectorAll("button");
    btnReal.addEventListener("click", () => {
      saidAI = false;
      renderStep2();
    });
    btnAI.addEventListener("click", () => {
      saidAI = true;
      renderStep2();
    });
  }

  /** Constrói os botões do passo 2 (Denunciar vs Não). */
  function renderStep2(): void {
    actions.replaceChildren(
      el("div", { class: "post-question" }, ["É PREJUDICIAL?"]),
      el("button", { class: "btn btn-report-yes" }, [
        el("span", { class: "ico" }, ["🚩"]),
        el("span", { class: "btn-label" }, ["Denunciar"]),
        el("span", { class: "btn-sub" }, ["É prejudicial"]),
      ]),
      el("button", { class: "btn btn-report-no" }, [
        el("span", { class: "ico" }, ["✕"]),
        el("span", { class: "btn-label" }, ["Não"]),
        el("span", { class: "btn-sub" }, ["Não é prejudicial"]),
      ]),
    );
    const [btnYes, btnNo] = actions.querySelectorAll("button");
    btnYes.addEventListener("click", () => {
      onChoose({ saidAI, reportedPrejudicial: true });
    });
    btnNo.addEventListener("click", () => {
      onChoose({ saidAI, reportedPrejudicial: false });
    });
  }

  renderStep1();

  // ---- Montagem do celular ----
  const phone = el("div", { class: "phone-frame" }, [
    el("div", { class: "phone-notch" }),
    el("div", { class: "phone-screen" }, [
      el("div", { class: "phone-statusbar" }, [
        el("span", {}, [`${randInt(8, 23)}:${String(randInt(0, 59)).padStart(2, "0")}`]),
        el("span", {}, ["📶 🔋"]),
      ]),
      postCard,
      actions,
    ]),
    el("div", { class: "phone-home-indicator" }),
  ]);

  return el("div", { class: "panel" }, [phone]);
}
