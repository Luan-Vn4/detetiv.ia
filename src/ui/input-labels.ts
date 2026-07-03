// Rótulos de entrada: mostra teclas no desktop e botões de toque no mobile.
// A detecção é feita uma vez no carregamento; em redimensionamentos raros o
// usuário pode recarregar a página.

export const isTouch = window.matchMedia("(pointer: coarse), (max-width: 768px)").matches;

export const INPUT_LABEL = {
  /** Iniciar/continuar nos menus: ESPAÇO no teclado, START no mobile. */
  start: isTouch ? "START" : "ESPAÇO",
  /** Ação primária no jogo: ESPAÇO no teclado, botão A no mobile. */
  action: isTouch ? "A" : "ESPAÇO",
  /** Movimento: setas/WASD no teclado, D-pad no mobile. */
  move: isTouch ? "D-PAD" : "Setas/WASD",
  /** Pausa/voltar: ESC no teclado, B no mobile. */
  pause: isTouch ? "B" : "ESC",
} as const;
