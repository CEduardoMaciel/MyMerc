import { describe, expect, test } from '@jest/globals';
import { getSuggestions, recordCategory, recordItemUse, resolveCategory, type Catalog, type ItemHistory } from '../itemHistory';
import { parseItemQuery } from '../parseItemInput';

const catalog: Catalog = {
  Alimentício: ['Açúcar', 'Arroz', 'Leite', 'Leite condensado', 'Café', 'Pão francês'],
  Frios: ['Queijo', 'Queijo prato'],
  Frutas: ['Banana', 'Abacaxi'],
};

const entry = (name: string, count: number, extra: Partial<ItemHistory[string]> = {}) => ({
  name, grupo: 'Alimentício' as const, unidade: 'un' as const, count, lastUsed: 0, ...extra,
});

describe('recordItemUse e recordCategory', () => {
  test('conta os usos pelo nome normalizado', () => {
    let h: ItemHistory = {};
    h = recordItemUse(h, { name: 'Leite', grupo: 'Alimentício', unidade: 'un' }, 1);
    h = recordItemUse(h, { name: 'leite', grupo: 'Alimentício', unidade: 'un' }, 2);
    expect(h.leite).toEqual({ name: 'leite', grupo: 'Alimentício', unidade: 'un', count: 2, lastUsed: 2 });
  });

  test('a correção de categoria fica gravada para o próximo uso (critério do RF03)', () => {
    let h = recordItemUse({}, { name: 'Kombucha', grupo: 'Outros', unidade: 'un' });
    h = recordCategory(h, 'Kombucha', 'Bebidas');
    expect(resolveCategory('kombucha', h, catalog)).toBe('Bebidas');
  });
});

describe('resolveCategory (RF03)', () => {
  test('histórico vence o catálogo', () => {
    expect(resolveCategory('Leite', { leite: entry('Leite', 1, { grupo: 'Frios' }) }, catalog)).toBe('Frios');
  });

  test('catálogo sem acento e sem maiúsculas', () => {
    expect(resolveCategory('ACUCAR', {}, catalog)).toBe('Alimentício');
  });

  test('primeira palavra no catálogo: "Queijo prato fatiado" vai para Frios', () => {
    expect(resolveCategory('Queijo prato fatiado', {}, catalog)).toBe('Frios');
  });

  test('item fora do catálogo vai para Outros', () => {
    expect(resolveCategory('Kombucha', {}, catalog)).toBe('Outros');
  });
});

describe('getSuggestions (RF02)', () => {
  const none = new Set<string>();

  test('campo vazio: mais usados do histórico, sem os que já estão na lista', () => {
    const history = { cafe: entry('Café', 5), leite: entry('Leite', 9), arroz: entry('Arroz', 2) };
    const result = getSuggestions({ query: '', history, catalog, listKeys: new Set(['leite']) });
    expect(result.map(s => s.name)).toEqual(['Café', 'Arroz']);
  });

  test('campo vazio sem histórico: nenhuma sugestão', () => {
    expect(getSuggestions({ query: '', history: {}, catalog, listKeys: none })).toEqual([]);
  });

  test('"acu" e "2 acu" sugerem Açúcar (critério do RF02)', () => {
    expect(getSuggestions({ query: parseItemQuery('acu').query, history: {}, catalog, listKeys: none })[0].name).toBe('Açúcar');
    expect(getSuggestions({ query: parseItemQuery('2 acu').query, history: {}, catalog, listKeys: none })[0].name).toBe('Açúcar');
  });

  test('começa com vem antes de contém', () => {
    const result = getSuggestions({ query: 'a', history: {}, catalog, listKeys: none });
    expect(result.map(s => s.name)).toEqual(['Abacaxi', 'Açúcar', 'Arroz', 'Banana', 'Café', 'Leite condensado', 'Pão francês', 'Queijo prato']);
  });

  test('item mais usado sobe na ordem (critério do RF02)', () => {
    const history = { 'leite condensado': entry('Leite condensado', 3) };
    const result = getSuggestions({ query: 'lei', history, catalog, listKeys: none });
    expect(result.map(s => s.name)).toEqual(['Leite condensado', 'Leite']);
  });

  test('item já na lista aparece marcado', () => {
    const result = getSuggestions({ query: 'ban', history: {}, catalog, listKeys: new Set(['banana']) });
    expect(result[0]).toMatchObject({ name: 'Banana', inList: true });
  });

  test('limite de 8 chips', () => {
    const big: Catalog = { Outros: Array.from({ length: 20 }, (_, i) => `Item ${i}`) };
    expect(getSuggestions({ query: 'item', history: {}, catalog: big, listKeys: none })).toHaveLength(8);
  });

  test('nada combina: lista vazia', () => {
    expect(getSuggestions({ query: 'xyz', history: {}, catalog, listKeys: none })).toEqual([]);
  });
});

describe('parseItemQuery', () => {
  test('separa a quantidade digitada da busca', () => {
    expect(parseItemQuery('3 ban')).toEqual({ query: 'ban', quantidade: 3, unidade: undefined });
    expect(parseItemQuery('1,5 kg car')).toEqual({ query: 'car', quantidade: 1.5, unidade: 'kg' });
    expect(parseItemQuery('ban')).toEqual({ query: 'ban', quantidade: undefined, unidade: undefined });
    expect(parseItemQuery('3')).toEqual({ query: '', quantidade: 3, unidade: undefined });
  });
});
