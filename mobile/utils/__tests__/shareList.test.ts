import { describe, it, expect } from '@jest/globals';
import type { Item } from '../../constants/constants';
import { formatListForShare } from '../shareList';

const item = (name: string, grupo: Item['grupo'], quantidade = 1, unidade: Item['unidade'] = 'un'): Item => ({ id: name, name, grupo, quantidade, unidade });

describe('formatListForShare', () => {
  it('agrupa por categoria, na ordem fixa, com quantidade só quando não é 1 un', () => {
    const text = formatListForShare([
      item('Pão', 'Padaria'),
      item('Leite', 'Bebidas', 2),
      item('Arroz', 'Alimentício'),
      item('Carne', 'Alimentício', 1.5, 'kg'),
    ]);
    expect(text).toBe([
      '🛒 *Lista de compras* (4 itens)',
      '🍽️ *Alimentício*\n• Arroz\n• Carne — 1,5 kg',
      '🥤 *Bebidas*\n• Leite — 2',
      '🥖 *Padaria*\n• Pão',
      '_Feita no MyMerc_',
    ].join('\n\n'));
  });
});
