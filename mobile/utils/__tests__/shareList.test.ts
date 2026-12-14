import { describe, it, expect } from '@jest/globals';
import type { Item } from '../../constants/constants';
import { copiedListFrom, formatListForShare, formatPurchaseResult, parseSharedList } from '../shareList';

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
      '_Feita no MyMerc. Copie esta mensagem e abra o MyMerc para importar._',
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

describe('copiedListFrom', () => {
  it('reconhece a mensagem do MyMerc e dá um id que depende só da lista', () => {
    const text = formatListForShare([{ id: '1', name: 'Leite', quantidade: 2, unidade: 'un', grupo: 'Alimentício' }]);
    const copied = copiedListFrom(text);
    expect(copied?.list.drafts.map(d => d.name)).toEqual(['Leite']);
    expect(copiedListFrom(text)?.id).toBe(copied?.id);
    // A mesma lista copiada de novo (espaços, prefixo de data do WhatsApp) continua com o mesmo id.
    expect(copiedListFrom(text + ' ')?.id).toBe(copied?.id);
    expect(copiedListFrom(`[14/12 10:00] Ana: ${text}`)?.id).toBe(copied?.id);
    // Outra quantidade é outra lista.
    const other = formatListForShare([{ id: '1', name: 'Leite', quantidade: 3, unidade: 'un', grupo: 'Alimentício' }]);
    expect(copiedListFrom(other)?.id).not.toBe(copied?.id);
  });

  it('ignora texto que não é lista do MyMerc', () => {
    expect(copiedListFrom('arroz\nfeijão')).toBeNull();
  });
});

describe('formatPurchaseResult', () => {
  const extra: Item = { ...item('Chocolate', 'Alimentício'), isTemp: true };

  it('separa comprados, não encontrados, não procurados e extras', () => {
    const text = formatPurchaseResult({
      confirmed: [item('Pão', 'Padaria'), item('Leite', 'Bebidas', 2), extra],
      notFound: [item('Picanha', 'Alimentício', 2, 'kg')],
      pending: [item('Sal', 'Alimentício')],
    });
    expect(text).toBe([
      '🛒 *Resultado da compra*\nComprei 2 de 4 itens da lista',
      '✅ *Comprei*\n• Leite — 2\n• Pão — 1',
      '❌ *Não encontrei*\n• Picanha — 2 kg',
      '⏳ *Não procurei*\n• Sal — 1',
      '⭐ *Levei a mais*\n• Chocolate — 1',
      '_Feito no MyMerc._',
    ].join('\n\n'));
  });

  it('omite seções vazias', () => {
    const text = formatPurchaseResult({ confirmed: [item('Pão', 'Padaria')], notFound: [], pending: [] });
    expect(text).toBe('🛒 *Resultado da compra*\nComprei 1 de 1 item da lista\n\n✅ *Comprei*\n• Pão — 1\n\n_Feito no MyMerc._');
  });

  it('não é confundido com uma lista para importar', () => {
    const text = formatPurchaseResult({ confirmed: [item('Pão', 'Padaria')], notFound: [item('Sal', 'Alimentício')], pending: [] });
    expect(parseSharedList(text)).toBeNull();
    expect(copiedListFrom(text)).toBeNull();
  });
});
