import { describe, expect, test } from '@jest/globals';
import { TIPS, TIP_MAX_LENGTH } from '../tips';

describe('dicas', () => {
  test('nenhuma passa do que cabe no banner', () => {
    expect(TIPS.filter(t => t.text.length > TIP_MAX_LENGTH)).toEqual([]);
  });

  test('o app é chamado pelo nome', () => {
    expect(TIPS.filter(t => /\b(app|aplicativo)\b/i.test(t.text))).toEqual([]);
  });

  test('não há dica repetida', () => {
    expect(new Set(TIPS.map(t => t.id)).size).toBe(TIPS.length);
    expect(new Set(TIPS.map(t => t.text)).size).toBe(TIPS.length);
  });

  test('as de uso do app e as de mercado se alternam', () => {
    expect(TIPS.slice(0, 4).map(t => t.about)).toEqual(['app', 'market', 'app', 'market']);
  });
});
