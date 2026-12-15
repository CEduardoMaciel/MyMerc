import { describe, expect, test } from '@jest/globals';
import type { Item } from '../../constants/constants';
import { DRAFT_IDLE_MS, draftPreview, isDraftStale } from '../draftList';

const items = (...names: string[]) => names.map((name, i) => ({ id: String(i), name }) as Item);

describe('lista temporária', () => {
  test('resume os nomes dos itens', () => {
    expect(draftPreview(items('Arroz', 'Leite'))).toBe('Arroz, Leite');
    expect(draftPreview(items('Arroz', 'Leite', 'Feijão', 'Sal', 'Café'))).toBe('Arroz, Leite, Feijão e mais 2');
  });

  test('só pergunta de novo depois de um tempo fora do app', () => {
    expect(isDraftStale(null, 1)).toBe(false);
    expect(isDraftStale(1000, 1000 + DRAFT_IDLE_MS - 1)).toBe(false);
    expect(isDraftStale(1000, 1000 + DRAFT_IDLE_MS)).toBe(true);
  });
});
