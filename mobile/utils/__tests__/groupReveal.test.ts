import { describe, expect, test } from '@jest/globals';
import { groupTapAction } from '../groupReveal';

const list = { listTop: 100, listHeight: 500 }; // ocupa de 100 a 600

describe('groupTapAction', () => {
  test('grupo aberto na última linha: mostra os itens em vez de recolher', () => {
    expect(groupTapAction({ ...list, tapY: 585, collapsed: false })).toEqual({ toggle: false, reveal: true });
  });

  test('grupo recolhido perto do fim da tela: abre e rola até ele', () => {
    expect(groupTapAction({ ...list, tapY: 585, collapsed: true })).toEqual({ toggle: true, reveal: true });
  });

  test('com itens visíveis, o toque só abre ou recolhe', () => {
    expect(groupTapAction({ ...list, tapY: 200, collapsed: false })).toEqual({ toggle: true, reveal: false });
    expect(groupTapAction({ ...list, tapY: 200, collapsed: true })).toEqual({ toggle: true, reveal: false });
  });

  test('sem posição (leitor de tela) ou lista não medida: só abre ou recolhe', () => {
    expect(groupTapAction({ ...list, tapY: undefined, collapsed: false })).toEqual({ toggle: true, reveal: false });
    expect(groupTapAction({ listTop: 0, listHeight: 0, tapY: 50, collapsed: false })).toEqual({ toggle: true, reveal: false });
  });
});
