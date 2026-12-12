import { describe, expect, test } from '@jest/globals';
import { normalizeItem, normalizeItems, toQuantityNumber } from '../normalizeItem';

describe('normalizeItem', () => {
  test('converte a quantidade antiga em texto para número e define a unidade padrão', () => {
    const antigo = { id: '1', name: 'Leite', quantidade: '2.00', grupo: 'Alimentício' };
    expect(normalizeItem(antigo)).toEqual({ id: '1', name: 'Leite', quantidade: 2, unidade: 'un', grupo: 'Alimentício' });
  });

  test('mantém um item que já está no formato novo', () => {
    const novo = { id: '1', name: 'Carne', quantidade: 1.5, unidade: 'kg', grupo: 'Frios' };
    expect(normalizeItem(novo)).toEqual(novo);
  });

  test('troca unidade desconhecida pelo padrão', () => {
    expect(normalizeItem({ id: '1', name: 'X', quantidade: 1, unidade: 'litros' }).unidade).toBe('un');
  });

  test('normalizeItems aceita só listas', () => {
    expect(normalizeItems(null)).toEqual([]);
    expect(normalizeItems([{ quantidade: '1,5' }])[0].quantidade).toBe(1.5);
  });

  test('toQuantityNumber trata vírgula, texto inválido e vazio', () => {
    expect(toQuantityNumber('1,5')).toBe(1.5);
    expect(toQuantityNumber('abc')).toBe(0);
    expect(toQuantityNumber('')).toBe(0);
    expect(toQuantityNumber(undefined)).toBe(0);
  });
});
