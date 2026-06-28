// ============================================================================
// Carregador de conteúdo. Lê os arquivos da pasta /public/challenges em tempo
// de execução (via fetch), então você pode adicionar/editar desafios SEM
// recompilar o projeto — basta criar a pasta e atualizar o manifest.json.
// ============================================================================

import type { AttentionPoint, Challenge, ChallengeMeta, DialogueLine, Manifest } from "./types";

const ROOT = "challenges";

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Falha ao carregar ${url} (${res.status})`);
  return (await res.json()) as T;
}

/** Carrega um único desafio (par de NPCs) de level-N/npc_pair-M. */
async function loadChallenge(level: number, pair: number): Promise<Challenge> {
  const dir = `${ROOT}/level-${level}/npc_pair-${pair}`;
  const [conversation, attentionPoints, meta] = await Promise.all([
    getJSON<DialogueLine[]>(`${dir}/conversation.json`),
    getJSON<AttentionPoint[]>(`${dir}/attention-points.json`),
    getJSON<ChallengeMeta>(`${dir}/meta.json`),
  ]);
  return {
    level,
    pair,
    imageUrl: `${dir}/${meta.image}`,
    conversation,
    attentionPoints,
    meta,
  };
}

/** Carrega TODOS os desafios de um nível, na ordem dos pares. */
export async function loadLevel(level: number): Promise<Challenge[]> {
  const manifest = await getJSON<Manifest>(`${ROOT}/manifest.json`);
  const entry = manifest.levels.find((l) => l.level === level);
  if (!entry) throw new Error(`Nível ${level} não existe no manifest.json`);
  return Promise.all(entry.pairs.map((p) => loadChallenge(level, p)));
}

/** Quantos níveis o manifest declara (para saber quando o jogo é vencido). */
export async function loadManifest(): Promise<Manifest> {
  return getJSON<Manifest>(`${ROOT}/manifest.json`);
}
