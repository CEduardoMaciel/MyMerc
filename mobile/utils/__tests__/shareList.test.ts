import { describe, it, expect } from '@jest/globals';
import type { Item } from '../../constants/constants';
import { formatListForShare, parseSharedList } from '../shareList';

const item = (name: string, grupo: Item['grupo'], quantidade = 1, unidade: Item['unidade'] = 'un'): Item => ({ id: name, name, grupo, quantidade, unidade });
const draft = ({ name, grupo, quantidade, unidade }: Item) => ({ name, grupo, quantidade, unidade });

describe('formatListForShare', () => {
  it('agrupa por categoria, na ordem fixa, sempre com a quantidade', () => {
    const text = formatListForShare([
      item('Pão', 'Padaria'),
      item('Leite', 'Bebidas', 2),
      item('Arroz', 'Alimentício'),
      item('Carne', 'Alimentício', 1.5, 'kg'),
    ]);
    expect(text).toBe([
      '🛒 *Lista de compras* (4 itens)',
      '🍽️ *Alimentício*\n• Arroz — 1\n• Carne — 1,5 kg',
      '🥤 *Bebidas*\n• Leite — 2',
      '🥖 *Padaria*\n• Pão — 1',
      '_Feita no MyMerc. Copie e cole no seu MyMerc para importar._',
    ].join('\n\n'));
  });
});

describe('parseSharedList', () => {
  const items = [
    item('Arroz', 'Alimentício'),
    item('Carne', 'Alimentício', 1.5, 'kg'),
    item('Leite', 'Bebidas', 2),
    item('Ovos', 'Frios', 2, 'dz'),
    item('Coca-Cola - zero', 'Bebidas', 6),
    item('Pão', 'Padaria'),
  ];

  it('lê de volta a mensagem do MyMerc com título, categorias, quantidades e unidades', () => {
    const parsed = parseSharedList(formatListForShare(items, 'Feira'));
    expect(parsed?.title).toBe('Feira');
    expect(parsed?.drafts).toEqual(expect.arrayContaining(items.map(draft)));
    expect(parsed?.drafts).toHaveLength(items.length);
  });

  it('aceita o texto sem asteriscos e com o prefixo de mensagens copiadas em grupo', () => {
    const text = formatListForShare(items, 'Feira').replace(/\*/g, '');
    const parsed = parseSharedList(`[12/12/2026 10:30] Ana: ${text}`);
    expect(parsed?.title).toBe('Feira');
    expect(parsed?.drafts).toHaveLength(items.length);
  });

  it('lê mensagens antigas, sem quantidade quando era 1 un', () => {
    const parsed = parseSharedList('🛒 *Lista de compras* (2 itens)\n\n🥖 *Padaria*\n• Pão\n• Bolo — 2\n\n_Feita no MyMerc_');
    expect(parsed?.drafts).toEqual([
      { name: 'Pão', quantidade: 1, unidade: 'un', grupo: 'Padaria' },
      { name: 'Bolo', quantidade: 2, unidade: 'un', grupo: 'Padaria' },
    ]);
  });

  it('ignora listas que não vieram do MyMerc', () => {
    expect(parseSharedList('arroz\nfeijão\n2 leite')).toBeNull();
    expect(parseSharedList('🛒 *Lista* (0 itens)')).toBeNull();
  });
});
