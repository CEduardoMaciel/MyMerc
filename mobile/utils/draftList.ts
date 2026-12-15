import type { Item } from '../constants/constants';

/** Tempo fora do app a partir do qual voltar a ele conta como abrir de novo. */
export const DRAFT_IDLE_MS = 60 * 60 * 1000;

export const isDraftStale = (leftAt: number | null, now: number) => leftAt !== null && now - leftAt >= DRAFT_IDLE_MS;

/** "Arroz, Leite, Feijão e mais 9" */
export const draftPreview = (items: Item[], max = 3) => {
  const shown = items.slice(0, max).map(i => i.name).join(', ');
  const more = items.length - max;
  return more > 0 ? `${shown} e mais ${more}` : shown;
};
