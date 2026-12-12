import type { Grupo, Item, Unidade } from '../constants/constants';
import { normalizeKey } from './text';

/** Dados de um item a adicionar, antes de ganhar id. */
export interface ItemDraft {
  name: string;
  quantidade: number;
  unidade: Unidade;
  grupo: Grupo;
}

export type AddResult =
  | { kind: 'added'; items: Item[]; item: Item }
  | { kind: 'merged'; items: Item[]; item: Item; before: number };

export const newItemId = () => `${Date.now()}-${Math.random()}`;

/**
 * Adiciona um item à lista (RF01, "Item que já está na lista").
 * Mesmo nome (sem acentos e maiúsculas) e mesma unidade: soma a quantidade no item existente.
 * Unidade diferente: entra como item separado.
 */
export const addOrMergeItem = (
  items: Item[],
  draft: ItemDraft,
  extra: Partial<Item> = {},
  makeId: () => string = newItemId,
): AddResult => {
  const key = normalizeKey(draft.name);
  const existing = items.find(i => normalizeKey(i.name) === key && i.unidade === draft.unidade);

  if (existing) {
    const item = { ...existing, quantidade: existing.quantidade + draft.quantidade };
    return { kind: 'merged', items: items.map(i => (i.id === existing.id ? item : i)), item, before: existing.quantidade };
  }

  const item: Item = { id: makeId(), ...draft, ...extra };
  return { kind: 'added', items: [item, ...items], item };
};

/** Move um item para outra categoria. */
export const changeItemGroup = (items: Item[], id: string, grupo: Grupo): Item[] =>
  items.map(i => (i.id === id ? { ...i, grupo } : i));
