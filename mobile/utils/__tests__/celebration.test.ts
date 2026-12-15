import { describe, it, expect } from '@jest/globals';
import { buildCelebration, shoppingMinutes } from '../celebration';
import { seededRandom } from '../random';

const MIN = 60000;

describe('shoppingMinutes', () => {
  it('arredonda e ignora compras sem início ou esquecidas abertas', () => {
    expect(shoppingMinutes(0, 10 * MIN)).toBeNull();
    expect(shoppingMinutes(1, 1 + 23.4 * MIN)).toBe(23);
    expect(shoppingMinutes(1, 1 + 10_000)).toBe(1);
    expect(shoppingMinutes(1, 1 + 300 * MIN)).toBeNull();
  });
});

describe('buildCelebration', () => {
  it('compra perfeita: tudo comprado, nada esquecido', () => {
    const c = buildCelebration({ bought: 18, notFound: 0, pending: 0, startedAt: 1, finishedAt: 1 + 25 * MIN });
    expect(c.title).toBe('Compra perfeita! 🎯');
    expect(c.lines).toEqual(['18 itens no carrinho', 'Em 25 min de mercado ⏱️', 'Nada esquecido 👏']);
  });

  it('com itens para depois, conta o que ficou para a próxima', () => {
    const c = buildCelebration({ bought: 1, notFound: 2, pending: 0, finishedAt: 5, extraLines: ['Marco!'] });
    expect(c.title).toBe('Compra concluída! 🎉');
    expect(c.lines).toEqual(['1 item no carrinho', '2 ficaram para a próxima', 'Marco!']);
  });
});

describe('seededRandom', () => {
  it('repete a sequência para a mesma semente e fica entre 0 e 1', () => {
    const a = seededRandom(42);
    const b = seededRandom(42);
    const values = Array.from({ length: 5 }, () => a());
    expect(values).toEqual(Array.from({ length: 5 }, () => b()));
    expect(values.every(v => v >= 0 && v < 1)).toBe(true);
  });
});
