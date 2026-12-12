import { describe, expect, test } from '@jest/globals';
import type { Item } from '../../constants/constants';
import {
  buildShoppingItems, buildShoppingSections, emptySession, getProgress, reconcileSession,
  removeExtra, setExtras, setItemStatus, setSessionQuantity, CART_SECTION_KEY,
} from '../shoppingSession';

const item = (id: string, name: string, grupo: Item['grupo'] = 'Alimentício'): Item =>
  ({ id, name, quantidade: 1, unidade: 'un', grupo });

const leite = item('a', 'Leite');
const arroz = item('b', 'Arroz');
const queijo = item('c', 'Queijo', 'Frios');
const extra: Item = { ...item('x', 'Kombucha', 'Bebidas'), isTemp: true };
const order = ['Alimentício', 'Bebidas', 'Frios'] as const;

describe('sessão de compra', () => {
  test('aplica estado e quantidade da sessão e inclui os extras', () => {
    let s = setItemStatus(emptySession(), 'a', 'confirmed');
    s = setSessionQuantity(s, 'b', 3);
    s = setExtras(s, [extra]);
    const items = buildShoppingItems([leite, arroz], s);
    expect(items.map(i => [i.id, i.status, i.quantidade])).toEqual([['a', 'confirmed', 1], ['b', 'pending', 3], ['x', 'pending', 1]]);
  });

  test('desmarcar volta o item para pendente', () => {
    const s = setItemStatus(setItemStatus(emptySession(), 'a', 'confirmed'), 'a', 'pending');
    expect(s.statuses).toEqual({});
  });

  test('quantidade de um extra muda no próprio extra', () => {
    const s = setSessionQuantity(setExtras(emptySession(), [extra]), 'x', 4);
    expect(s.extras[0].quantidade).toBe(4);
    expect(s.quantities).toEqual({});
  });

  test('excluir extra remove também o estado dele', () => {
    const s = removeExtra(setItemStatus(setExtras(emptySession(), [extra]), 'x', 'confirmed'), 'x');
    expect(s).toEqual(emptySession());
  });
});

describe('reconcileSession', () => {
  test('sem sessão salva, começa do zero', () => {
    expect(reconcileSession(null, [leite])).toEqual(emptySession());
  });

  test('descarta estados de itens que saíram da lista', () => {
    const s = { statuses: { a: 'confirmed' as const, z: 'confirmed' as const }, quantities: {}, extras: [] };
    expect(reconcileSession(s, [leite, arroz]).statuses).toEqual({ a: 'confirmed' });
  });

  test('lista trocada por completo: sessão antiga é descartada, inclusive os extras', () => {
    const s = { statuses: { z: 'confirmed' as const }, quantities: {}, extras: [extra] };
    expect(reconcileSession(s, [leite])).toEqual(emptySession());
  });

  test('mantém extras e o estado deles', () => {
    const s = { statuses: { a: 'confirmed' as const, x: 'not_purchased' as const }, quantities: {}, extras: [extra] };
    expect(reconcileSession(s, [leite])).toEqual(s);
  });
});

describe('progresso (RF06)', () => {
  test('não encontrados contam na barra, mas não no texto', () => {
    let s = setItemStatus(emptySession(), 'a', 'confirmed');
    s = setItemStatus(s, 'b', 'not_purchased');
    const p = getProgress(buildShoppingItems([leite, arroz, queijo], s));
    expect(p).toEqual({ total: 3, inCart: 1, resolved: 2, notFound: 1, allResolved: false });
  });

  test('tudo resolvido', () => {
    const s = setItemStatus(emptySession(), 'a', 'not_purchased');
    expect(getProgress(buildShoppingItems([leite], s)).allResolved).toBe(true);
  });

  test('lista vazia não está resolvida', () => {
    expect(getProgress([]).allResolved).toBe(false);
  });
});

describe('buildShoppingSections (RF06)', () => {
  test('pendentes por grupo e comprados na seção No carrinho, no fim', () => {
    const s = setItemStatus(emptySession(), 'a', 'confirmed');
    const sections = buildShoppingSections(buildShoppingItems([leite, arroz, queijo], s), 'none', new Set(), order);
    expect(sections.map(x => [x.key, x.data.map(i => i.id)])).toEqual([
      ['Alimentício', ['b']],
      ['Frios', ['c']],
      [CART_SECTION_KEY, ['a']],
    ]);
  });

  test('grupo com tudo resolvido some da parte de cima', () => {
    let s = setItemStatus(emptySession(), 'c', 'confirmed');
    s = setItemStatus(s, 'a', 'not_purchased');
    const keys = buildShoppingSections(buildShoppingItems([leite, queijo], s), 'none', new Set(), order).map(x => x.key);
    expect(keys).toEqual([CART_SECTION_KEY]);
  });

  test('item recém-marcado continua no grupo durante o atraso', () => {
    const s = setItemStatus(emptySession(), 'a', 'confirmed');
    const sections = buildShoppingSections(buildShoppingItems([leite], s), 'none', new Set(), order, new Set(['a']));
    expect(sections.map(x => x.key)).toEqual(['Alimentício']);
  });
});
