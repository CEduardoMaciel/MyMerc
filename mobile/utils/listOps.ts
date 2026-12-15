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

/** Quantos dos itens novos já estão na lista e teriam a quantidade somada (mesma regra de addOrMergeItem). */
export const countRepeated = (items: Item[], drafts: ItemDraft[]): number => {
  const keyOf = (i: Pick<Item, 'name' | 'unidade'>) => `${normalizeKey(i.name)}|${i.unidade}`;
  const current = new Set(items.map(keyOf));
  return new Set(drafts.map(keyOf).filter(k => current.has(k))).size;
};

/** Campos que o painel de detalhes confirma (a quantidade é salva na hora). */
export type ItemDetailsChanges = Pick<Item, 'name' | 'unidade' | 'grupo'>;

/** Move um item para outra categoria. */
export const changeItemGroup = (items: Item[], id: string, grupo: Grupo): Item[] =>
  items.map(i => (i.id === id ? { ...i, grupo } : i));

/** Altera a quantidade de um item. */
export const setItemQuantity = (items: Item[], id: string, quantidade: number): Item[] =>
  items.map(i => (i.id === id ? { ...i, quantidade } : i));

/** Remove um item. */
export const removeItem = (items: Item[], id: string): Item[] => items.filter(i => i.id !== id);

/** Passo do + e − (decisão de 12/12/2026: 1 em qualquer unidade). */
export const QUANTITY_STEP = 1;

/** No mínimo, o − vira lixeira (RF04). */
export const isAtMinimum = (quantidade: number) => quantidade <= QUANTITY_STEP;

export const incrementQuantity = (q: number) => Math.round((q + QUANTITY_STEP) * 100) / 100;

/** Diminui sem chegar a zero: abaixo do mínimo, a ação é excluir. */
export const decrementQuantity = (q: number) => (isAtMinimum(q) ? q : Math.round((q - QUANTITY_STEP) * 100) / 100);

export interface ListSection {
  grupo: Grupo;
  /** Quantidade de itens do grupo, mesmo recolhido. */
  count: number;
  collapsed: boolean;
  data: Item[];
}

/**
 * Seções da lista (RF04): uma por categoria com itens, na ordem fixa das categorias.
 * Dentro do grupo, ordem de inclusão (mais novo primeiro) ou A a Z. Grupo recolhido fica sem linhas.
 */
export const buildSections = (
  items: Item[],
  sortBy: 'none' | 'alphabetical',
  collapsed: ReadonlySet<string>,
  order: readonly Grupo[],
): ListSection[] =>
  order
    .map(grupo => {
      let groupItems = items.filter(i => i.grupo === grupo);
      if (sortBy === 'alphabetical') groupItems = [...groupItems].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      const isCollapsed = collapsed.has(grupo);
      return { grupo, count: groupItems.length, collapsed: isCollapsed, data: isCollapsed ? [] : groupItems };
    })
    .filter(s => s.count > 0);

/** Resumo do cabeçalho: "12 itens · 4 categorias". Lista vazia: texto vazio. */
export const listSummary = (items: Item[], minutes: number | null = null) => {
  if (items.length === 0) return '';
  const groups = new Set(items.map(i => i.grupo)).size;
  const base = `${items.length} ${items.length === 1 ? 'item' : 'itens'} · ${groups} ${groups === 1 ? 'categoria' : 'categorias'}`;
  return minutes ? `${base} · uns ${minutes} min de mercado` : base;
};

// ---- Desfazer ----
// Cada Desfazer reverte só a própria ação, aplicado sobre a lista de agora. Assim o que a pessoa mudou
// depois (+/−, outro item) não se perde, como aconteceria ao voltar uma cópia da lista inteira.

/** Item adicionado ou somado por uma ação, para o Desfazer: o que entrou novo sai, o que foi somado subtrai. */
export interface AddedChange {
  id: string;
  /** Quanto foi somado a um item que já existia; ausente se o item entrou novo. */
  added?: number;
}

export const changeOf = (result: AddResult): AddedChange =>
  result.kind === 'merged' ? { id: result.item.id, added: result.item.quantidade - result.before } : { id: result.item.id };

/** Desfaz adições: remove os itens novos e tira a quantidade somada (sem deixar menor que o passo). */
export const undoAdditions = (items: Item[], changes: AddedChange[]): Item[] =>
  [...changes].reverse().reduce((list, change) => {
    if (change.added === undefined) return removeItem(list, change.id);
    return list.map(i => (i.id === change.id ? { ...i, quantidade: Math.max(QUANTITY_STEP, i.quantidade - change.added!) } : i));
  }, items);

/** Devolve um item excluído à posição em que estava (se ainda não voltou). */
export const restoreItemAt = (items: Item[], item: Item, index: number): Item[] => {
  if (items.some(i => i.id === item.id)) return items;
  const next = [...items];
  next.splice(Math.min(index, next.length), 0, item);
  return next;
};

/**
 * Desfaz "Limpar lista": a lista anterior volta. Itens adicionados depois continuam; se um deles
 * tem o mesmo nome de um item que voltou, fica a versão nova, para não duplicar.
 */
export const restoreClearedList = (items: Item[], cleared: Item[]): Item[] => {
  const now = new Map(items.map(i => [normalizeKey(i.name), i]));
  const restored = cleared.map(i => now.get(normalizeKey(i.name)) ?? i);
  const restoredKeys = new Set(cleared.map(i => normalizeKey(i.name)));
  return [...restored, ...items.filter(i => !restoredKeys.has(normalizeKey(i.name)))];
};

/** Volta só os campos indicados de um item (ex.: nome, unidade e categoria antes da edição). */
export const revertItemFields = (items: Item[], id: string, fields: Partial<Item>): Item[] =>
  items.map(i => (i.id === id ? { ...i, ...fields } : i));
