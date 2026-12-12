import { describe, it, expect } from '@jest/globals';
import { looksLikeList, parseListText, splitListText } from '../pasteList';

describe('looksLikeList', () => {
  it('reconhece várias linhas ou várias vírgulas', () => {
    expect(looksLikeList('arroz\nfeijão')).toBe(true);
    expect(looksLikeList('arroz, feijão, leite')).toBe(true);
    expect(looksLikeList('arroz, feijão')).toBe(false);
    expect(looksLikeList('2 leite')).toBe(false);
    expect(looksLikeList('1,5 kg carne, sal')).toBe(false);
  });
});

describe('splitListText', () => {
  it('separa linhas do WhatsApp, tirando marcadores', () => {
    expect(splitListText('Lista:\n- Arroz\n• 2 feijão\n1. Leite.\n[x] Café\n\n')).toEqual(['Lista:', 'Arroz', '2 feijão', 'Leite', 'Café']);
  });

  it('separa vírgulas, ponto e vírgula e o "e" final', () => {
    expect(splitListText('arroz, 2 feijão; leite e café')).toEqual(['arroz', '2 feijão', 'leite', 'café']);
  });
});

describe('parseListText', () => {
  it('aplica as regras de quantidade e unidade da barra de entrada', () => {
    const items = parseListText('- 2 leite\n- 1,5 kg carne\n- arroz 5kg');
    expect(items.map(i => [i.name, i.quantidade, i.unidade])).toEqual([
      ['Leite', 2, 'un'], ['Carne', 1.5, 'kg'], ['Arroz 5kg', 1, 'un'],
    ]);
  });
});
