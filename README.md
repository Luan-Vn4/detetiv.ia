# Olho Vivo 🦸 — protótipo

Jogo educativo (web, TypeScript) onde o jogador é um super-herói contra fake
news e desinformação feitas por **imagens geradas por IA**. Estética Pokémon/GBA,
cores pastel, pixelado, **tela horizontal**. Todo o texto do jogo está em
**Português (Brasil)**.

---

## Como rodar

O projeto usa **Vite + TypeScript**. Você precisa do **Node.js** (18+).

> ⚠️ Detectei que o Node **não está instalado** nesta máquina. Para instalar no
> Windows: `winget install OpenJS.NodeJS.LTS` (ou baixe em https://nodejs.org).

Depois:

```bash
npm install
npm run dev      # abre o servidor de desenvolvimento (http://localhost:5173)
npm run build    # gera a versão de produção em /dist
npm run preview  # serve a versão de produção
```

Controles: **Setas/WASD** para andar, **ESPAÇO** (ou Enter/E) para investigar e
avançar diálogos. No feed, clique nos botões **Confiável** / **Denunciar**.

---

## Estrutura do conteúdo (o que você vai editar)

Os desafios ficam em `public/challenges/` e são lidos **em tempo de execução**
(via `fetch`), então **dá para adicionar/editar sem recompilar** — basta criar a
pasta e registrar no `manifest.json`.

```
public/challenges/
  manifest.json                 # quais fases/pares existem
  level-<1..6>/
    npc_pair-<1,2,3...>/
      image.svg|png|jpg         # a imagem do post
      conversation.json         # a discussão dos NPCs (balão de introdução)
      attention-points.json     # regiões que denunciam ser IA
      meta.json                 # gabarito + explicação educativa
```

### `manifest.json`
```json
{ "levels": [ { "level": 1, "pairs": [1,2,3] }, { "level": 2, "pairs": [1,2,3,4] } ] }
```
Para liberar as fases 3–6, crie as pastas e acrescente as entradas aqui. O número
de pares por fase segue a regra do enunciado: **fase 1 = 3 pares, +1 por fase**
(3,4,5,6,7,8). Há posições de NPC pré-definidas para até 8 pares.

### `conversation.json` — `DialogueLine[]`
```json
[ { "character": "1", "text": "..." }, { "character": "2", "text": "..." } ]
```
`character`: `"1"` = estranho da esquerda, `"2"` = da direita.

### `attention-points.json` — `AttentionPoint[]`
```json
[ { "coordinate": [118, 250], "message": "Esta mão tem 6 dedos." } ]
```
`coordinate` é em **pixels da imagem** (no mesmo sistema do `imageSize` do
`meta.json`). No feedback, um marcador aparece **exatamente** nessa região com a
mensagem colada (proximidade espacial). Imagens **reais** levam lista vazia `[]`.

### `meta.json` — `ChallengeMeta` (gabarito)
```json
{
  "isAI": true,
  "image": "image.svg",
  "handle": "@perfil",
  "caption": "legenda do post",
  "imageSize": [320, 320],
  "verdict": "Frase de feedback explicando o veredito."
}
```
> `meta.json` foi **acrescentado** ao esquema original porque o jogo precisa de
> uma fonte de verdade (`isAI`), do tamanho natural da imagem (para posicionar os
> marcadores) e da explicação educativa. `conversation.json` e
> `attention-points.json` seguem o formato que você pediu.

As imagens de exemplo são **SVGs** desenhados à mão (mão com 6 dedos, sombra
impossível, texto embaralhado, logo derretido…). Troque por fotos reais
(`.png`/`.jpg`) à vontade — só ajuste `image` e `imageSize` no `meta.json`.

---

## Balanceamento

Quase todos os números de design estão em [`src/config.ts`](src/config.ts):
cronômetro (60s), bônus por acerto (+15s), pontos (+100), ganho de alienação por
erro (escala com a fase), redução por acerto, velocidade do herói, etc.

## Mapa do código

| Arquivo | Papel |
|---|---|
| `src/main.ts` | máquina de estados + loop principal |
| `src/config.ts` | constantes de balanceamento |
| `src/content.ts` | carrega os desafios do disco |
| `src/state.ts` | estado do jogo |
| `src/alienation.ts` | distorção visual/sonora gradual |
| `src/ui/overworld.ts` | mundo estilo GBA (canvas) |
| `src/ui/dialogue.ts` | balão de introdução |
| `src/ui/feed.ts` | rede social simulada (decisão) |
| `src/ui/feedback.ts` | feedback com marcadores nas pistas |
| `src/ui/hud.ts` | tempo / pontos / barra de alienação |
| `src/ui/screens.ts` | título, fim de fase, game over, vitória |
