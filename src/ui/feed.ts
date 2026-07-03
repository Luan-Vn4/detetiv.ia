// ============================================================================
// Fase do FEED: rede social simulada dentro de um celular pixel-art.
// Fluxo de dois passos:
//   Passo 1: "O que você acha deste post?" → Real | Gerado por IA
//   Passo 2: "Acha que este post é prejudicial?" → Sim, denunciar | Não
// Depois chama onChoose com o Judgment completo (saidAI + reportedPrejudicial).
// ============================================================================

import { CONFIG } from "../config";
import type { AttentionPoint, Challenge, Judgment } from "../types";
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
  lupeUsed: boolean,
  onLupeUsed: () => void,
  lupeHintShown: boolean,
  onLupeHintShown: () => void,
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

  // ---- Botão da lupa (1 uso por nível) ----
  const lupeBtn = el("button", { class: "lupe-btn", "aria-label": "Usar lupa" }, ["🔍"]);
  if (lupeUsed) lupeBtn.classList.add("lupe-btn--used");
  postImage.append(lupeBtn);

  // ---- Balão de dica da lupa (mostrado na 1ª interação do nível) ----
  if (!lupeHintShown) {
    const hint = el("div", { class: "lupe-hint" }, [
      "Use a lupa 🔍 para procurar pistas na imagem!",
    ]);
    postImage.append(hint);
    onLupeHintShown();
    // Remove o balão após 4 segundos.
    window.setTimeout(() => hint.remove(), 4000);
    // Remove ao clicar na lupa.
    lupeBtn.addEventListener("click", () => hint.remove(), { once: true });
  }

  let lupeActive = false;

  /** Converte coordenadas de clique para pixels da imagem natural. */
  function clickToImageCoords(e: MouseEvent): [number, number] {
    const img = postImage.querySelector("img");
    if (!img) return [-1, -1];
    const rect = img.getBoundingClientRect();
    const [iw, ih] = challenge.meta.imageSize;
    const containerAspect = rect.width / rect.height;
    const imgAspect = iw / ih;
    let drawW = rect.width;
    let drawH = rect.height;
    let offsetX = 0;
    let offsetY = 0;
    if (imgAspect > containerAspect) {
      drawH = rect.width / imgAspect;
      offsetY = (rect.height - drawH) / 2;
    } else {
      drawW = rect.height * imgAspect;
      offsetX = (rect.width - drawW) / 2;
    }
    const dx = e.clientX - rect.left - offsetX;
    const dy = e.clientY - rect.top - offsetY;
    return [(dx / drawW) * iw, (dy / drawH) * ih];
  }

  /** Encontra o ponto de atenção mais próximo dentro do raio de tolerância. */
  function findNearestPoint(click: [number, number]): AttentionPoint | null {
    let nearest: AttentionPoint | null = null;
    let nearestDist: number = CONFIG.lupeClickRadiusPx;
    for (const p of challenge.attentionPoints) {
      const ddx = p.coordinate[0] - click[0];
      const ddy = p.coordinate[1] - click[1];
      const dist = Math.sqrt(ddx * ddx + ddy * ddy);
      if (dist <= nearestDist) {
        nearest = p;
        nearestDist = dist;
      }
    }
    return nearest;
  }

  /** Revela um marcador temporário na posição do ponto de atenção. */
  function revealPoint(point: AttentionPoint): void {
    const [iw, ih] = challenge.meta.imageSize;
    const left = (point.coordinate[0] / iw) * 100;
    const top = (point.coordinate[1] / ih) * 100;
    const marker = el("div", { class: "marker marker--lupe", style: `left:${left}%;top:${top}%` }, [
      el("div", { class: "ring" }),
    ]);
    postImage.append(marker);
    window.setTimeout(() => marker.remove(), CONFIG.lupeRevealMs);
  }

  /** Ativa/desativa o modo lupa (toggle). */
  lupeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (lupeUsed) return;
    lupeActive = !lupeActive;
    lupeBtn.classList.toggle("lupe-btn--active", lupeActive);
    postImage.classList.toggle("post-image-wrap--lupe", lupeActive);
  });

  /** Clique na imagem: se lupa ativa, consome o uso e revela pista se acertar. */
  postImage.addEventListener("click", (e) => {
    if (!lupeActive || lupeUsed) return;
    // Ignora cliques no próprio botão da lupa.
    if (e.target === lupeBtn || lupeBtn.contains(e.target as Node)) return;

    lupeActive = false;
    lupeUsed = true;
    lupeBtn.classList.remove("lupe-btn--active");
    lupeBtn.classList.add("lupe-btn--used");
    postImage.classList.remove("post-image-wrap--lupe");
    onLupeUsed();

    const click = clickToImageCoords(e);
    const point = findNearestPoint(click);
    if (point) revealPoint(point);
  });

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
