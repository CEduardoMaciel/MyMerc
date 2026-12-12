import { describe, expect, test } from '@jest/globals';
import type { Item } from '../../constants/constants';
import { addOrMergeItem, buildSections, changeItemGroup, decrementQuantity, incrementQuantity, isAtMinimum, listSummary, removeItem, setItemQuantity } from '../listOps';
import { formatQuantity, formatQuantityWithUnit, normalizeKey } from '../text';

const leite: Item = { id: 'a', name: 'Leite', quantidade: 2, unidade: 'un', grupo: 'Alimentício' };
const carne: Item = { id: 'b', name: 'Carne', quantidade: 1, unidade: 'kg', grupo: 'Frios' };
const makeId = () => 'novo';

describe('addOrMergeItem', () => {
  test('item novo entra no topo da lista', () => {
    const r = addOrMergeItem([leite], { name: 'Pão', quantidade: 1, unidade: 'un', grupo: 'Padaria' }, {}, makeId);
    expect(r.kind).toBe('added');
    expect(r.items.map(i => i.id)).toEqual(['novo', 'a']);
  });

  test('mesmo nome e mesma unidade soma a quantidade: Leite 2 + "1 leite" = 3', () => {
    const r = addOrMergeItem([leite], { name: 'leite', quantidade: 1, unidade: 'un', grupo: 'Alimentício' }, {}, makeId);
    expect(r).toMatchObject({ kind: 'merged', before: 2, item: { id: 'a', quantidade: 3 } });
    expect(r.items).toHaveLength(1);
  });

  test('ignora acentos ao comparar nomes', () => {
    const acucar: Item = { ...leite, id: 'c', name: 'Açúcar' };
    expect(addOrMergeItem([acucar], { name: 'acucar', quantidade: 1, unidade: 'un', grupo: 'Alimentício' }).kind).toBe('merged');
  });

  test('unidade diferente entra como item separado', () => {
    const r = addOrMergeItem([carne], { name: 'Carne', quantidade: 500, unidade: 'g', grupo: 'Frios' }, {}, makeId);
    expect(r.kind).toBe('added');
    expect(r.items).toHaveLength(2);
  });

  test('aplica campos extras ao item novo', () => {
    const r = addOrMergeItem([], { name: 'Pão', quantidade: 1, unidade: 'un', grupo: 'Padaria' }, { isTemp: true }, makeId);
    expect(r.item.isTemp).toBe(true);
  });
});

test('changeItemGroup move só o item indicado', () => {
  expect(changeItemGroup([leite, carne], 'a', 'Bebidas').map(i => i.grupo)).toEqual(['Bebidas', 'Frios']);
});

describe('text', () => {
  test('normalizeKey', () => expect(normalizeKey('  Açúcar   Refinado ')).toBe('acucar refinado'));
  test('formatQuantity', () => {
    expect(formatQuantity(2)).toBe('2');
    expect(formatQuantity(1.5)).toBe('1,5');
    expect(formatQuantityWithUnit(1.5, 'kg')).toBe('1,5 kg');
    expect(formatQuantityWithUnit(3, 'un')).toBe('3');
  });
});

describe('quantidade (RF04)', () => {
  test('+ e − mudam em 1, inclusive em kg', () => {
    expect(incrementQuantity(1)).toBe(2);
    expect(incrementQuantity(1.5)).toBe(2.5);
    expect(decrementQuantity(3)).toBe(2);
    expect(decrementQuantity(1.5)).toBe(0.5);
  });

  test('no mínimo o − não diminui (vira lixeira)', () => {
    expect(isAtMinimum(1)).toBe(true);
    expect(isAtMinimum(0.5)).toBe(true);
    expect(isAtMinimum(2)).toBe(false);
    expect(decrementQuantity(1)).toBe(1);
  });

  test('setItemQuantity e removeItem', () => {
    expect(setItemQuantity([leite, carne], 'a', 5)[0].quantidade).toBe(5);
    expect(removeItem([leite, carne], 'a').map(i => i.id)).toEqual(['b']);
  });
});

describe('buildSections (RF04)', () => {
  const order = ['Alimentício', 'Frios', 'Padaria'] as const;
  const pao: Item = { id: 'c', name: 'Pão', quantidade: 1, unidade: 'un', grupo: 'Padaria' };
  const arroz: Item = { id: 'd', name: 'Arroz', quantidade: 1, unidade: 'un', grupo: 'Alimentício' };

  test('grupos na ordem fixa, sem grupos vazios, todos abertos', () => {
    const s = buildSections([pao, leite, arroz], 'none', new Set(), order);
    expect(s.map(x => x.grupo)).toEqual(['Alimentício', 'Padaria']);
    expect(s[0].data.map(i => i.name)).toEqual(['Leite', 'Arroz']);
  });

  test('ordem A a Z dentro do grupo', () => {
    const s = buildSections([leite, arroz], 'alphabetical', new Set(), order);
    expect(s[0].data.map(i => i.name)).toEqual(['Arroz', 'Leite']);
  });

  test('grupo recolhido mantém a contagem e fica sem linhas', () => {
    const s = buildSections([leite, arroz], 'none', new Set(['Alimentício']), order);
    expect(s[0]).toMatchObject({ count: 2, collapsed: true, data: [] });
  });
});

describe('listSummary', () => {
  test('plural e singular', () => {
    expect(listSummary([])).toBe('');
    expect(listSummary([leite])).toBe('1 item · 1 categoria');
    expect(listSummary([leite, carne])).toBe('2 itens · 2 categorias');
  });
});
