# Manifesto de Assets — Fase 2 (sprites do canvas)

Objetivo: levar o overworld (`src/ui/overworld.ts`, atualmente desenhado com
retângulos via `ctx.fillRect`) à fidelidade visual de **The Legend of Zelda:
The Minish Cap** (GBA). Hoje os "treinadores" são figuras de ~12×15px num canvas
base de **240×160** (escalado por inteiro via CSS com `image-rendering: pixelated`).

> ⚠️ **Importante — separação entre mundo e feed.** Os NPCs do overworld são
> **aldeões genéricos** (sprite fixo). A **imagem do desafio** (com seu
> `meta.imageSize` e os `attention-points`) NÃO aparece no canvas — ela é
> renderizada no DOM (`feed.ts` / `feedback.ts`) como `<img>` natural. Portanto
> **não há conflito** entre um sprite fixo de NPC e o sistema por-desafio de
> `imageSize`/`attention-points`: o canvas usa sprites genéricos; o DOM usa a
> imagem original do desafio. A Fase 2 toca só o canvas.

## Convenções gerais de estilo (obrigatório para todos os sprites)
- **Paleta:** gramados exuberantes (#8fc94e/#5f9e36/#3f7a2a), terra/caminho
  (#c9a86a/#9e8350), azuis reais (#2f4ea0/#1f3168/#142046), dourado (#c89734/
  #f2cf63), pergaminho (#f0e0b0/#fff6d8). Manter saturação quente, sem tons
  pastéis lavados.
- **Proporções Minish Cap:** cabeça grande (~40% da altura), corpo pequeno,
  membros curtos, contorno escuro (1px #2a1a0a) para legibilidade no zoom.
- **Formato:** PNG com transparência, fundo transparente (não magenta).
  Escala de origem 1× (16×16 lógico); fornecer também 2×/3× se possível, mas a
  renderização usa a escala 1× com `imageSmoothingEnabled = false`.
- **Licença:** CC0 (preferencial) ou CC-BY — registrar atribuição em
  `LICENSE-ASSETS.txt`. Fontes preferidas: Kenney (CC0), OpenGameArt
  (filtrar CC0/CC-BY), "LPC / Liberated Pixel Cup", "Mini Pixel Pack".

---

## 1. Herói — ciclo de caminhada, 4 direções
- **Nome:** `hero_walk.png`
- **Propósito:** substituir `drawTrainer` (figurinha genérica) pela **detetive** — heroína original do jogo "Detetiv.ia" (NÃO é o Link).
- **Dimensões:** sprite base **16×16 px** por quadro.
- **Layout da folha:** 4 colunas (quadros) × 4 linhas (direções), ordem das
  linhas = **baixo, esquerda, cima, direita** (convensão RPG Maker / GBA).
  Total da folha: **64×64 px**.
- **Quadros:** 4 por direção (1 = parado, 2–4 = passos); alternar 2↔4 ao andar.
- **Também necessário:** 1 quadro **parado** por direção (pode reusar o quadro 1)
  e um quadro de **"interagindo"/falando** (direção baixo), 16×16.
- **Notas de estilo (detetive — personagem original, NÃO o Link):**
  - **Proporção:** chibi extremo, cabeça ≈ 50% da altura, olhos grandes, membros
    curtos, contorno escuro 1 px (`#2a1a0a`).
  - **Chapéu:** fedora de detetive bege (`--mc-earth-*`) com banda escura — lê
    como "detetive" mesmo em 16×16.
  - **Cabelo:** bob ruivo/ginger morno aparecendo sob a aba — sinaliza a heroína
    sem detalhe de rosto nesta escala.
  - **Vestimenta:** trench coat/cape bege com **cachecol ou barra da capa que
    esvoace** ao andar (o "rabo" de movimento estilo Minish Cap, reinterpretado
    como acessório de detetive).
  - **Acessório-assinatura:** **lupa** — segurada no parado, erguida no quadro
    de "interagindo/falando".
  - **Acentos:** azul real (`--mc-royal-*`) ou dourado (`--mc-gold-*`).
  - **Sem vermelho** na heroína — vermelho fica reservado para
    alienação/alerta/Denunciar (cor-símbolo do jogo).

## 2. NPCs — base genérica de aldeões (x variações)
- **Nome:** `npc_townsfolk_sheet.png`
- **Propósito:** substituir os NPCs genéricos do overworld (vêm em pares
  discutindo). Hoje são 2 sprites por par com cores de chapéu diferentes
  (`hatL`/`hatR` em `palettes[]`).
- **Quantidade:** ao menos **8 variações** de aldeões (cobrem até 8 pares do
  nível 6) com roupas/cabelos distintos, para variedade visual.
- **Dimensões:** sprite base **16×16 px** por quadro.
- **Layout:** por variação, 3 quadros × 2 direções (esquerda, direita) = 6
  quadros. Folha: 8 variações × (6 quadros) → arrumar em grade (ex.: 8 colunas
  × 6 linhas = 96×128 px, ou uma linha por variação).
- **Quadros:** 1 parado + 2 de "conversa/balanço" (animação sutil de quem fala).
- **Notas de estilo:** roupas em tons terrosos/azuis/dourados da paleta;
  rostos expressivos mesmo em 16px. **Não** usar a imagem do desafio aqui — o
  sprite é fixo e genérico.

## 3. Tiles — chão (grama) + caminho
- **Nome:** `tileset_ground.png`
- **Propósito:** substituir o `fillRect` de grama + tuftos + caminho em cruz.
- **Dimensões:** tiles de **16×16 px** (encaixam num 240×160 = grade 15×10).
- **Peças necessárias (mínimo):**
  - Grama base (1) + 2–3 variações de grama com tufos (quebra de repetição).
  - Borda de transição grama→caminho (cantos + lados) **ou** versão auto-tile.
  - Caminho de terra (1) + 2 variações (pedrinhas).
  - Opcional: detalhes espalháveis (flores miúdas, fendas) como "objects" 16×16.
- **Notas de estilo:** grama densa e viva (não pastel); caminho de terra
  dourada (#c9a86a) com leves pedras. Bordas suaves mas pixeladas.

## 4. Props — árvores, arbustos, pedras, cercas
- **Nome:** `props_nature.png`
- **Propósito:** substituir a borda atual de árvores (blocos verdes no entorno).
- **Peças (cada uma em 16×16 ou 16×32):**
  - **Árvore** (copa + tronco): 16×24 ou 16×32, com sombra no chão.
  - **Arbusto/bush** (pode esconder itens): 16×16.
  - **Pedra/rocha**: 16×16, 1–2 tamanhos.
  - **Cerca/mureta de pedra** (decoração de praça): 16×16, peça reta + canto.
  - **Flores/cogumelos** espalháveis: 8×8 ou 16×16.
- **Notas de estilo:** copas com 2–3 tons de verde + sombra; troncos em
  #6b4423/#8b5a2b. Sombras projetadas (semi-transparente, preto ~30%).

## 5. Ícones de balão de fala (estado do par)
- **Nome:** `speech_icons.png`
- **Propósito:** substituir `drawSpeechIcon` ("!?" discutindo / "✓" tranquilizado).
- **Dimensões:** **12×10 px** cada (caixinha) + ponta; folha com 2 quadros.
- **Notas de estilo:** balão branco com borda azul (#1f3168); "✓" verde
  (#3e8e2e) quando resolvido; "!?" vermelho (#c0392b) quando discutindo.

---

## 6. (Opcional) Quadros de UI que o CSS NÃO consegue replicar perfeitamente
A Fase 1 já recriou as molduras em CSS puro. Para fidelidade máxima, considerar
**9-slice frames** em PNG (cantos ornamentados com volutas douradas):

- `frame_dialogue.png` — caixa de diálogo com cantos ornamentados + **ponta
  triangular** (tail) apontando ao personagem que fala. 9-slice, ~36×36 bordas.
- `frame_hud.png` — painel do HUD (canto superior) com ornamento de canto.
- `frame_portrait.png` — moldura de retrato (se a Fase 2 adicionar retrato do
  NPC na caixa de diálogo, como em Minish Cap). 48×48 internos.
- `title_plaque.png` — placa dourada de título para a tela inicial (`Detetiv.ia`).

Esses são **opcionais** — só baixar se a direção de arte quiser ir além do CSS.

---

## Sequência sugerida de implementação (Fase 2 no canvas)
1. Carregar `tileset_ground.png` e refazer o fundo do `render()` (grama + path)
   com tiles, preservando a troca de paleta por fase (`LEVEL_PALETTES`).
2. Carregar `props_nature.png` e reposicionar árvores/cerca no entorno.
3. Substituir `drawTrainer` do herói por `hero_walk.png` (animação por direção).
4. Substituir os NPCs por `npc_townsfolk_sheet.png` (variações por índice do par).
5. Trocar `drawSpeechIcon` por `speech_icons.png`.
6. (Opcional) Aplicar `frame_dialogue.png` 9-slice na caixa do DOM para fechar
   o polimento visual.

## Reconciliação com o sistema por-desafio (resumo)
- **Canvas (overworld):** sprites fixos e genéricos (herói + aldeões + tiles).
  Não depende de `imageSize`/`attention-points`.
- **DOM (feed/feedback):** usa a imagem original do desafio com seu
  `imageSize` natural; os `attention-points` são posicionados em % sobre essa
  imagem. **Sem mudanças necessárias** nesta fase — só o canvas evolui.
