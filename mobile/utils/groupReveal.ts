/** Espaço abaixo do toque que ainda deixa ver um item inteiro do grupo. Menos que isso: os itens estão escondidos. */
export const HIDDEN_ITEMS_SPACE = 72;

/** Parte da altura da lista que precisa sobrar abaixo do cabeçalho; com menos, abrir o grupo também rola a lista. */
const COMFORTABLE_SPACE_RATIO = 0.4;

export interface GroupTap {
  /** Posição vertical do toque na tela. Ausente quando o toque vem do leitor de tela. */
  tapY: number | undefined;
  listTop: number;
  listHeight: number;
  collapsed: boolean;
}

/**
 * O que fazer ao tocar no cabeçalho de um grupo.
 * Cabeçalho na última linha da tela: os itens ficam abaixo da área visível, então um grupo já aberto
 * parece fechado. Nesse caso o toque mostra os itens em vez de recolher o grupo.
 */
export const groupTapAction = ({ tapY, listTop, listHeight, collapsed }: GroupTap): { toggle: boolean; reveal: boolean } => {
  if (tapY === undefined || !(listHeight > 0)) return { toggle: true, reveal: false };
  const below = listTop + listHeight - tapY;
  if (collapsed) return { toggle: true, reveal: below < listHeight * COMFORTABLE_SPACE_RATIO };
  const hidden = below < HIDDEN_ITEMS_SPACE;
  return { toggle: !hidden, reveal: hidden };
};
