import { describe, it, expect } from '@jest/globals';
import type { Item } from '../../constants/constants';
import {
  DAY_MS, MAX_PURCHASE_RECORDS, achievementLines, addPurchaseRecord, buildPurchaseRecord, estimateMinutes,
  monthlyList, perfectStreak, purchaseRhythm, weekdayItems, type PurchaseRecord,
} from '../purchaseHistory';

const MIN = 60000;
/** Uma sexta-feira ao meio-dia (UTC), longe de virada de dia em qualquer fuso do Brasil. */
const FRIDAY = Date.UTC(2026, 11, 11, 15);

const it2 = (name: string, quantidade = 1) => ({ key: name.toLowerCase(), name, grupo: 'Alimentício' as const, unidade: 'un' as const, quantidade });

const record = (finishedAt: number, names: string[], notFound: string[] = [], minutes?: number): PurchaseRecord => ({
  id: String(finishedAt),
  finishedAt,
  startedAt: minutes ? finishedAt - minutes * MIN : undefined,
  items: names.map(n => it2(n)),
  notFound,
});

describe('buildPurchaseRecord / addPurchaseRecord', () => {
  const items: Item[] = [
    { id: '1', name: 'Café', quantidade: 2, unidade: 'un', grupo: 'Alimentício', status: 'confirmed' },
    { id: '2', name: 'Pão', quantidade: 1, unidade: 'un', grupo: 'Padaria', status: 'not_purchased' },
    { id: '3', name: 'Sal', quantidade: 1, unidade: 'un', grupo: 'Alimentício', status: 'pending' },
  ];

  it('guarda só os comprados e os nomes dos deixados para depois', () => {
    const r = buildPurchaseRecord(items, 10, 20);
    expect(r.items.map(i => i.name)).toEqual(['Café']);
    expect(r.notFound).toEqual(['pao']);
  });

  it('ignora compra sem nada comprado e limita o tamanho do histórico', () => {
    expect(addPurchaseRecord([], record(1, []))).toEqual([]);
    const many = Array.from({ length: MAX_PURCHASE_RECORDS }, (_, i) => record(i + 1, ['A']));
    const next = addPurchaseRecord(many, record(999, ['B']));
    expect(next).toHaveLength(MAX_PURCHASE_RECORDS);
    expect(next[next.length - 1].finishedAt).toBe(999);
  });
});

describe('weekdayItems', () => {
  it('traz o que aparece em metade das compras do mesmo dia da semana', () => {
    const records = [
      record(FRIDAY - 14 * DAY_MS, ['Carvão', 'Carne', 'Pão']),
      record(FRIDAY - 7 * DAY_MS, ['Carvão', 'Carne']),
      record(FRIDAY - 8 * DAY_MS, ['Leite']),
    ];
    const friday = new Date(FRIDAY).getDay();
    expect(weekdayItems(records, friday, new Set()).map(i => i.name)).toEqual(['Carne', 'Carvão', 'Pão']);
    expect(weekdayItems(records, friday, new Set(['carne'])).map(i => i.name)).toEqual(['Carvão', 'Pão']);
  });

  it('precisa de pelo menos 2 compras naquele dia', () => {
    expect(weekdayItems([record(FRIDAY, ['A'])], new Date(FRIDAY).getDay(), new Set())).toEqual([]);
  });
});

describe('purchaseRhythm', () => {
  it('calcula a média de dias e a próxima compra', () => {
    const records = [0, 7, 14, 21].map(d => record(FRIDAY - 21 * DAY_MS + d * DAY_MS, ['A']));
    const r = purchaseRhythm(records, FRIDAY + 5 * DAY_MS)!;
    expect(r.everyDays).toBe(7);
    expect(r.daysUntil).toBe(2);
    expect(r.nextWeekday).toBe((new Date(FRIDAY).getDay() + 7) % 7);
  });

  it('precisa de 3 compras em dias diferentes', () => {
    expect(purchaseRhythm([record(FRIDAY, ['A']), record(FRIDAY + 1000, ['A'])], FRIDAY)).toBeNull();
  });
});

describe('estimateMinutes', () => {
  it('usa a média de minutos por item, arredondada de 5 em 5', () => {
    const records = [record(1e9, ['A', 'B'], [], 20), record(2e9, ['A', 'B', 'C', 'D'], [], 40)];
    expect(estimateMinutes(records, 12)).toBe(120);
    expect(estimateMinutes(records, 1)).toBe(10);
    expect(estimateMinutes([record(1e9, ['A'], [], 10)], 5)).toBeNull();
  });
});

describe('perfectStreak e achievementLines', () => {
  it('conta compras seguidas sem itens para depois', () => {
    expect(perfectStreak([record(1, ['A'], ['x']), record(2, ['A']), record(3, ['A'])])).toBe(2);
  });

  it('comemora primeira compra, sequência e total de itens', () => {
    expect(achievementLines([], [record(1, ['A'])])).toEqual(['Primeira compra com o MyMerc! 🥳']);
    const before = [record(1, Array.from({ length: 45 }, (_, i) => `I${i}`))];
    const after = [...before, record(2, Array.from({ length: 10 }, (_, i) => `J${i}`))];
    expect(achievementLines(before, after)).toEqual(['2 compras seguidas sem esquecer nada 🔥', '50 itens comprados no total 🧺']);
  });

  it('continua comemorando depois de 100 compras guardadas', () => {
    let records: ReturnType<typeof addPurchaseRecord> = [];
    let lines: string[] = [];
    for (let n = 1; n <= 250; n++) {
      const next = addPurchaseRecord(records, record(n, ['A']));
      lines = achievementLines(records, next);
      if (n === 100) expect(lines).toContain('100ª compra com o MyMerc 🏆');
      records = next;
    }
    expect(records).toHaveLength(MAX_PURCHASE_RECORDS);
    expect(records[records.length - 1]).toMatchObject({ seq: 250, itemsTotal: 250 });
    expect(lines).toEqual(['100 compras seguidas sem esquecer nada 🔥', '250 itens comprados no total 🧺']);
  });
});

describe('monthlyList', () => {
  it('monta a lista com o que aparece em metade das compras dos últimos 60 dias', () => {
    const records = [
      { ...record(FRIDAY - 30 * DAY_MS, ['Arroz', 'Café']), items: [it2('Arroz', 2), it2('Café')] },
      { ...record(FRIDAY - 20 * DAY_MS, ['Arroz']), items: [it2('Arroz', 2)] },
      record(FRIDAY - 10 * DAY_MS, ['Arroz', 'Leite']),
      record(FRIDAY - 1 * DAY_MS, ['Leite', 'Café']),
    ];
    const list = monthlyList(records, FRIDAY);
    expect(list.map(i => [i.name, i.quantidade])).toEqual([['Arroz', 2], ['Café', 1], ['Leite', 1]]);
  });

  it('precisa de 4 compras espalhadas por 3 semanas', () => {
    const close = [1, 2, 3, 4].map(d => record(FRIDAY - d * DAY_MS, ['A']));
    expect(monthlyList(close, FRIDAY)).toEqual([]);
  });
});
