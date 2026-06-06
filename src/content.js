// ============================================================================
// Carregador de conteúdo. Lê os arquivos da pasta /public/challenges em tempo
// de execução (via fetch), então você pode adicionar/editar desafios SEM
// recompilar o projeto — basta criar a pasta e atualizar o manifest.json.
// ============================================================================
const ROOT = "challenges";
async function getJSON(url) {
    const res = await fetch(url);
    if (!res.ok)
        throw new Error(`Falha ao carregar ${url} (${res.status})`);
    return (await res.json());
}
/** Carrega um único desafio (par de NPCs) de level-N/npc_pair-M. */
async function loadChallenge(level, pair) {
    const dir = `${ROOT}/level-${level}/npc_pair-${pair}`;
    const [conversation, attentionPoints, meta] = await Promise.all([
        getJSON(`${dir}/conversation.json`),
        getJSON(`${dir}/attention-points.json`),
        getJSON(`${dir}/meta.json`)
    ]);
    return {
        level,
        pair,
        imageUrl: `${dir}/${meta.image}`,
        conversation,
        attentionPoints,
        meta
    };
}
/** Carrega TODOS os desafios de um nível, na ordem dos pares. */
export async function loadLevel(level) {
    const manifest = await getJSON(`${ROOT}/manifest.json`);
    const entry = manifest.levels.find((l) => l.level === level);
    if (!entry)
        throw new Error(`Nível ${level} não existe no manifest.json`);
    return Promise.all(entry.pairs.map((p) => loadChallenge(level, p)));
}
/** Quantos níveis o manifest declara (para saber quando o jogo é vencido). */
export async function loadManifest() {
    return getJSON(`${ROOT}/manifest.json`);
}
