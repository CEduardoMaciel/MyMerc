import type { Grupo, Item, Unidade } from '../constants/constants';
import { normalizeKey } from './text';

/** Uso registrado de um item no perfil (RF02). A chave do histórico é o nome normalizado. */
export interface HistoryEntry {
  name: string;
  grupo: Grupo;
  unidade: Unidade;
  count: number;
  lastUsed: number;
}

export type ItemHistory = Record<string, HistoryEntry>;

/** Catálogo fixo de produtos por categoria (`sugestoes.ts`). */
export type Catalog = Partial<Record<Grupo, readonly string[]>>;

export interface Suggestion {
  key: string;
  name: string;
  grupo: Grupo;
  unidade: Unidade;
  count: number;
  /** O item já está na lista (o chip mostra ✓). */
  inList: boolean;
}

export const MAX_SUGGESTIONS = 8;

/** Soma um uso ao histórico, guardando o nome, a categoria e a unidade mais recentes. */
export const recordItemUse = (
  history: ItemHistory,
  item: Pick<Item, 'name' | 'grupo' | 'unidade'>,
  now = Date.now(),
): ItemHistory => {
  const key = normalizeKey(item.name);
  const previous = history[key];
  return {
    ...history,
    [key]: { name: item.name, grupo: item.grupo, unidade: item.unidade, count: (previous?.count ?? 0) + 1, lastUsed: now },
  };
};

/** Grava a categoria corrigida pela pessoa, para o próximo uso do mesmo nome (RF03, aprendizado). */
export const recordCategory = (history: ItemHistory, name: string, grupo: Grupo, now = Date.now()): ItemHistory => {
  const key = normalizeKey(name);
  const previous = history[key];
  return {
    ...history,
    [key]: previous
      ? { ...previous, grupo }
      : { name, grupo, unidade: 'un', count: 0, lastUsed: now },
  };
};

/** Procura um nome no catálogo, sem acentos e sem maiúsculas. */
export const findInCatalog = (name: string, catalog: Catalog): { name: string; grupo: Grupo } | null => {
  const key = normalizeKey(name);
  for (const [grupo, nomes] of Object.entries(catalog) as [Grupo, readonly string[]][]) {
    const found = nomes.find(n => normalizeKey(n) === key);
    if (found) return { name: found, grupo };
  }
  return null;
};

/**
 * Escolhe a categoria de um item novo (RF03), parando na primeira que encontrar:
 * histórico do perfil → catálogo → primeira palavra no catálogo → Outros.
 */
export const resolveCategory = (name: string, history: ItemHistory, catalog: Catalog): Grupo => {
  const fromHistory = history[normalizeKey(name)];
  if (fromHistory) return fromHistory.grupo;

  const fromCatalog = findInCatalog(name, catalog);
  if (fromCatalog) return fromCatalog.grupo;

  const words = normalizeKey(name).split(' ');
  if (words.length > 1) {
    const fromFirstWord = findInCatalog(words[0], catalog);
    if (fromFirstWord) return fromFirstWord.grupo;
  }

  return 'Outros';
};

const byCountThenName = (a: Suggestion, b: Suggestion) =>
  b.count - a.count || a.name.localeCompare(b.name, 'pt-BR');

/**
 * Sugestões em chips (RF02).
 * - Sem texto: os itens mais usados do histórico que ainda não estão na lista.
 * - Com texto: primeiro os nomes que começam com o texto, depois os que o contêm;
 *   em cada grupo, os mais usados primeiro (o histórico vem antes do catálogo) e, no empate, ordem alfabética.
 */
export const getSuggestions = ({
  query, history, catalog, listKeys, limit = MAX_SUGGESTIONS,
}: {
  query: string;
  history: ItemHistory;
  catalog: Catalog;
  /** Nomes normalizados dos itens que já estão na lista. */
  listKeys: Set<string>;
  limit?: number;
}): Suggestion[] => {
  const q = normalizeKey(query);
  const candidates = new Map<string, Suggestion>();

  for (const [grupo, nomes] of Object.entries(catalog) as [Grupo, readonly string[]][]) {
    for (const name of nomes) {
      const key = normalizeKey(name);
      if (!candidates.has(key)) {
        candidates.set(key, { key, name, grupo, unidade: 'un', count: 0, inList: listKeys.has(key) });
      }
    }
  }
  for (const [key, entry] of Object.entries(history)) {
    candidates.set(key, { key, name: entry.name, grupo: entry.grupo, unidade: entry.unidade, count: entry.count, inList: listKeys.has(key) });
  }

  if (!q) {
    return [...candidates.values()]
      .filter(s => s.count > 0 && !s.inList)
      .sort((a, b) => byCountThenName(a, b) || (history[b.key]?.lastUsed ?? 0) - (history[a.key]?.lastUsed ?? 0))
      .slice(0, limit);
  }

  const startsWith: Suggestion[] = [];
  const contains: Suggestion[] = [];
  for (const s of candidates.values()) {
    if (s.key.startsWith(q)) startsWith.push(s);
    else if (s.key.includes(q)) contains.push(s);
  }
  return [...startsWith.sort(byCountThenName), ...contains.sort(byCountThenName)].slice(0, limit);
};
