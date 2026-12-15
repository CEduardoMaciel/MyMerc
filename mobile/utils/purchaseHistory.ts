import type { Grupo, Item, Unidade } from '../constants/constants';
import { shoppingMinutes } from './celebration';
import { normalizeKey } from './text';

/**
 * Histórico de compras finalizadas do perfil. Cada compra guarda quando aconteceu e o que foi comprado,
 * e daqui saem os padrões: dia da semana, ritmo, tempo de mercado, sequências, marcos e a lista do mês.
 */

export const DAY_MS = 24 * 60 * 60 * 1000;
/** Compras guardadas, no máximo. As mais antigas saem. */
export const MAX_PURCHASE_RECORDS = 100;

export interface PurchaseRecordItem {
  key: string;
  name: string;
  grupo: Grupo;
  unidade: Unidade;
  quantidade: number;
}

export interface PurchaseRecord {
  id: string;
  startedAt?: number;
  finishedAt: number;
  /** Itens comprados (marcados no carrinho). */
  items: PurchaseRecordItem[];
  /** Nomes normalizados dos itens deixados para depois. */
  notFound: string[];
  /**
   * Número desta compra e total de itens comprados até ela, contando as que já saíram do histórico
   * (ele guarda só as últimas 100). Registros antigos não têm: aí vale a contagem do que está guardado.
   */
  seq?: number;
  itemsTotal?: number;
}

export const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'] as const;

const toRecordItem = (i: Item): PurchaseRecordItem => ({
  key: normalizeKey(i.name), name: i.name, grupo: i.grupo, unidade: i.unidade, quantidade: i.quantidade,
});

/** Monta o registro de uma compra a partir dos itens do modo compras. */
export const buildPurchaseRecord = (items: Item[], startedAt: number | undefined, finishedAt: number): PurchaseRecord => ({
  id: String(finishedAt),
  startedAt,
  finishedAt,
  items: items.filter(i => i.status === 'confirmed').map(toRecordItem),
  notFound: items.filter(i => i.status === 'not_purchased').map(i => normalizeKey(i.name)),
});

/** Número de compras e total de itens até a última compra do histórico. */
const totalsOf = (records: PurchaseRecord[]) => {
  const last = records[records.length - 1];
  return {
    count: last?.seq ?? records.length,
    items: last?.itemsTotal ?? records.reduce((s, r) => s + r.items.length, 0),
  };
};

/** Acrescenta a compra ao histórico, com os totais acumulados. Compras sem nenhum item comprado não contam. */
export const addPurchaseRecord = (records: PurchaseRecord[], record: PurchaseRecord): PurchaseRecord[] => {
  if (record.items.length === 0) return records;
  const totals = totalsOf(records);
  const numbered = { ...record, seq: totals.count + 1, itemsTotal: totals.items + record.items.length };
  return [...records, numbered].slice(-MAX_PURCHASE_RECORDS);
};

const weekdayOf = (time: number) => new Date(time).getDay();

/** Número do dia no fuso do aparelho (uma compra às 22h conta no mesmo dia, não no seguinte em UTC). */
const localDay = (time: number) => Math.floor((time - new Date(time).getTimezoneOffset() * 60000) / DAY_MS);

/** Item frequente de um conjunto de compras: em quantas aparece e a última forma usada. */
interface Frequency {
  item: PurchaseRecordItem;
  times: number;
  quantities: number[];
}

const frequencies = (records: PurchaseRecord[]): Map<string, Frequency> => {
  const map = new Map<string, Frequency>();
  for (const r of records) {
    for (const i of r.items) {
      const f = map.get(i.key);
      if (f) { f.times++; f.item = i; f.quantities.push(i.quantidade); } else map.set(i.key, { item: i, times: 1, quantities: [i.quantidade] });
    }
  }
  return map;
};

const mostCommon = (values: number[]) => {
  const counts = new Map<number, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
};

/**
 * Padrão do dia: itens que aparecem em pelo menos metade das compras feitas neste dia da semana
 * ("Sexta você costuma levar carvão e carne"). Precisa de pelo menos 2 compras nesse dia.
 */
export const weekdayItems = (records: PurchaseRecord[], weekday: number, exclude: Set<string>, limit = 4): PurchaseRecordItem[] => {
  const sameDay = records.filter(r => weekdayOf(r.finishedAt) === weekday);
  if (sameDay.length < 2) return [];
  return [...frequencies(sameDay).values()]
    .filter(f => f.times / sameDay.length >= 0.5 && !exclude.has(f.item.key))
    .sort((a, b) => b.times - a.times || a.item.name.localeCompare(b.item.name, 'pt-BR'))
    .slice(0, limit)
    .map(f => f.item);
};

export interface Rhythm {
  /** Média de dias entre compras. */
  everyDays: number;
  /** Dia da semana previsto para a próxima compra (0 = domingo). */
  nextWeekday: number;
  /** Dias até a próxima compra prevista (negativo: atrasada). */
  daysUntil: number;
}

/** Ritmo de compra: média de dias entre as compras (precisa de 3 compras em dias diferentes). */
export const purchaseRhythm = (records: PurchaseRecord[], now: number): Rhythm | null => {
  const days = [...new Set(records.map(r => localDay(r.finishedAt)))].sort((a, b) => a - b);
  if (days.length < 3) return null;
  const recent = days.slice(-6);
  const gaps = recent.slice(1).map((d, i) => d - recent[i]);
  const everyDays = Math.max(1, Math.round(gaps.reduce((s, g) => s + g, 0) / gaps.length));
  const nextDay = recent[recent.length - 1] + everyDays;
  const daysUntil = nextDay - localDay(now);
  return { everyDays, daysUntil, nextWeekday: (((new Date(now).getDay() + daysUntil) % 7) + 7) % 7 };
};

/** Estimativa de tempo de mercado para uma lista, pela média de minutos por item das compras anteriores. */
export const estimateMinutes = (records: PurchaseRecord[], itemCount: number): number | null => {
  const rates = records
    .map(r => ({ minutes: shoppingMinutes(r.startedAt, r.finishedAt), items: r.items.length + r.notFound.length }))
    .filter((r): r is { minutes: number; items: number } => r.minutes !== null && r.items > 0)
    .map(r => r.minutes / r.items);
  if (rates.length < 2 || itemCount === 0) return null;
  const perItem = rates.reduce((s, r) => s + r, 0) / rates.length;
  return Math.max(5, Math.round((perItem * itemCount) / 5) * 5);
};

/** Compras seguidas, das mais recentes para trás, sem nenhum item deixado para depois. */
export const perfectStreak = (records: PurchaseRecord[]): number => {
  let streak = 0;
  for (let i = records.length - 1; i >= 0 && records[i].notFound.length === 0; i--) streak++;
  return streak;
};

const PURCHASE_MILESTONES = [1, 5, 10, 25, 50, 100];
const ITEM_MILESTONES = [50, 100, 250, 500, 1000, 2500];

/** Linhas de conquista ao acrescentar uma compra: sequência sem esquecer nada e marcos de uso. */
export const achievementLines = (before: PurchaseRecord[], after: PurchaseRecord[]): string[] => {
  const lines: string[] = [];
  // Nenhuma compra entrou (ex.: nada no carrinho). O tamanho não serve: com 100 guardadas, ele não muda.
  if (after[after.length - 1] === before[before.length - 1]) return lines;
  const streak = perfectStreak(after);
  if (streak >= 2) lines.push(`${streak} compras seguidas sem esquecer nada 🔥`);
  const previous = totalsOf(before);
  const { count, items } = totalsOf(after);
  if (PURCHASE_MILESTONES.includes(count)) {
    lines.push(count === 1 ? 'Primeira compra com o MyMerc! 🥳' : `${count}ª compra com o MyMerc 🏆`);
  }
  const crossed = ITEM_MILESTONES.filter(m => previous.items < m && items >= m).pop();
  if (crossed) lines.push(`${crossed} itens comprados no total 🧺`);
  return lines;
};

/**
 * Lista do mês automática: itens que aparecem em pelo menos metade das compras dos últimos 60 dias,
 * com a quantidade mais comum. Precisa de 4 compras espalhadas por pelo menos 3 semanas.
 */
export const monthlyList = (records: PurchaseRecord[], now: number): Item[] => {
  const recent = records.filter(r => now - r.finishedAt <= 60 * DAY_MS);
  if (recent.length < 4) return [];
  const span = recent[recent.length - 1].finishedAt - recent[0].finishedAt;
  if (span < 21 * DAY_MS) return [];
  return [...frequencies(recent).values()]
    .filter(f => f.times / recent.length >= 0.5)
    .sort((a, b) => a.item.name.localeCompare(b.item.name, 'pt-BR'))
    .map(f => ({
      id: `mensal-${f.item.key}`,
      name: f.item.name,
      grupo: f.item.grupo,
      unidade: f.item.unidade,
      quantidade: mostCommon(f.quantities),
    }));
};
