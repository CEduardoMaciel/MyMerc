import { describe, it, expect } from '@jest/globals';
import type { QuickList } from '../../constants/constants';
import type { PurchaseRecord } from '../purchaseHistory';
import {
  DEFAULT_NOTIFICATION_SETTINGS, INACTIVITY_DEFAULT_DAYS, describeReminder, planNotifications, suggestReminder,
  type NotificationSettings,
} from '../reminders';
import { withDefaults } from '../settings';

const DAY = 24 * 60 * 60 * 1000;
// Quarta-feira, 10/06/2026, 12h (hora local).
const NOW = new Date(2026, 5, 10, 12).getTime();
const at = (daysFromNow: number, hour: number) => {
  const d = new Date(NOW + daysFromNow * DAY);
  d.setHours(hour, 0, 0, 0);
  return d.getTime();
};

const record = (finishedAt: number): PurchaseRecord => ({ id: String(finishedAt), finishedAt, items: [], notFound: [] });
/** Compras a cada `every` dias, a última `lastDaysAgo` dias atrás. */
const purchasesEvery = (every: number, lastDaysAgo: number, count = 4) =>
  Array.from({ length: count }, (_, i) => record(NOW - (lastDaysAgo + (count - 1 - i) * every) * DAY));

const quick = (id: string, daysAgo: number, n = 2): QuickList => ({
  id, date: '', timestamp: NOW - daysAgo * DAY, items: Array.from({ length: n }, (_, i) => ({ id: `${id}${i}`, name: `x${i}`, quantidade: 1, unidade: 'un', grupo: 'Outros' })),
});

const plan = (overrides: Partial<Parameters<typeof planNotifications>[0]> = {}, notifications: Partial<NotificationSettings> = {}) =>
  planNotifications({
    notifications: { ...DEFAULT_NOTIFICATION_SETTINGS, ...notifications },
    expirationDays: 7,
    quickLists: [],
    savedLists: [],
    purchases: [],
    now: NOW,
    ...overrides,
  });

describe('planNotifications', () => {
  it('avisa da listagem rápida um dia antes de vencer, na hora escolhida', () => {
    const [n] = plan({ quickLists: [quick('a', 2, 3)] }).filter(p => p.id.startsWith('quick-'));
    expect(n.trigger).toEqual({ type: 'date', date: at(4, 9) });
    expect(n.body).toContain('3 itens');
    expect(n.target).toEqual({ kind: 'quickLists' });
  });

  it('não agenda aviso de listagem que já passou do ponto', () => {
    expect(plan({ quickLists: [quick('a', 6)] }).some(p => p.id === 'quick-a')).toBe(false);
  });

  it('sem compras, avisa depois de 14 dias sem uso', () => {
    const n = plan().find(p => p.id === 'inactivity')!;
    expect(n.trigger).toEqual({ type: 'date', date: at(INACTIVITY_DEFAULT_DAYS, 9) });
  });

  it('com ritmo de compra, avisa alguns dias depois da compra prevista', () => {
    const n = plan({ purchases: purchasesEvery(7, 2) }).find(p => p.id === 'inactivity')!;
    expect(n.trigger).toEqual({ type: 'date', date: at(-2 + 7 + 3, 9) });
    expect(n.body).toContain('10 dias');
  });

  it('se já passou do prazo, avisa no dia seguinte', () => {
    const n = plan({ purchases: purchasesEvery(7, 30) }).find(p => p.id === 'inactivity')!;
    expect(n.trigger).toEqual({ type: 'date', date: at(1, 9) });
  });

  it('avisos automáticos desligados: só os lembretes que a pessoa criou', () => {
    const planned = plan(
      { quickLists: [quick('a', 1)], savedLists: [{ name: 'Lanches', items: [1, 2], reminder: { frequency: 'weekly', weekday: 5 } }, { name: 'Mês', items: [] }] },
      { enabled: false, shoppingReminder: { frequency: 'monthly', day: 5 }, hour: 18 },
    );
    expect(planned.map(p => p.id)).toEqual(['shopping-reminder', 'list-Lanches']);
    expect(planned[0].trigger).toEqual({ type: 'monthly', day: 5, hour: 18 });
    expect(planned[1].trigger).toEqual({ type: 'weekly', weekday: 5, hour: 18 });
    expect(planned[1].target).toEqual({ kind: 'savedList', name: 'Lanches' });
  });
});

describe('suggestReminder', () => {
  it('sugere semanal no dia em que a pessoa costuma comprar', () => {
    // Última compra 2 dias atrás (segunda), a cada 7 dias: próxima numa segunda.
    expect(suggestReminder(purchasesEvery(7, 2), NOW)).toEqual({ frequency: 'weekly', weekday: 1 });
  });

  it('sugere mensal para quem compra de mês em mês', () => {
    expect(suggestReminder(purchasesEvery(30, 5), NOW)).toEqual({ frequency: 'monthly', day: new Date(NOW + 25 * DAY).getDate() });
  });

  it('não sugere sem ritmo ou para quem compra quase todo dia', () => {
    expect(suggestReminder([], NOW)).toBeNull();
    expect(suggestReminder(purchasesEvery(1, 0, 5), NOW)).toBeNull();
  });
});

describe('describeReminder', () => {
  it('descreve a repetição com o gênero certo do dia', () => {
    expect(describeReminder({ frequency: 'daily' })).toBe('todo dia');
    expect(describeReminder({ frequency: 'weekly', weekday: 5 })).toBe('toda sexta');
    expect(describeReminder({ frequency: 'weekly', weekday: 6 })).toBe('todo sábado');
    expect(describeReminder({ frequency: 'monthly', day: 5 })).toBe('todo dia 5');
  });
});

describe('withDefaults', () => {
  it('sem nada guardado, usa os valores padrão', () => {
    expect(withDefaults(null)).toEqual({ theme: 'light', expirationDays: 7, notifications: { enabled: true, hour: 9, shoppingReminder: null } });
  });

  it('completa configurações antigas e corrige valores fora do aceitável', () => {
    expect(withDefaults({ theme: 'dark', expirationDays: 0 } as never)).toEqual({
      theme: 'dark', expirationDays: 7, notifications: { enabled: true, hour: 9, shoppingReminder: null },
    });
    expect(withDefaults({ expirationDays: 15, notifications: { enabled: false, hour: 3, shoppingReminder: null } }).notifications)
      .toEqual({ enabled: false, hour: 9, shoppingReminder: null });
    expect(withDefaults({ expirationDays: 15 }).expirationDays).toBe(15);
  });
});
