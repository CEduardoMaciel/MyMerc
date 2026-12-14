import type { QuickList } from '../constants/constants';
import { APP_STRINGS } from '../constants/strings';
import { purchaseRhythm, WEEKDAYS, type PurchaseRecord } from './purchaseHistory';

/**
 * Notificações locais: o que agendar a partir do estado do app.
 * Tudo aqui é função pura; quem agenda de fato é services/notifications.ts.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** Sem ritmo de compra conhecido, avisa depois deste tempo sem comprar. */
export const INACTIVITY_DEFAULT_DAYS = 14;
/** Com ritmo conhecido, avisa este tanto de dias depois da compra prevista. */
export const INACTIVITY_GRACE_DAYS = 3;
/** Faixa do horário dos avisos: nada de madrugada. */
export const MIN_HOUR = 6;
export const MAX_HOUR = 22;
/** Último dia do mês aceito no lembrete mensal: todo mês tem até o dia 28. */
export const MAX_MONTH_DAY = 28;

/** Repetição de um lembrete. `weekday` segue Date.getDay (0 = domingo). */
export type Reminder =
  | { frequency: 'daily' }
  | { frequency: 'weekly'; weekday: number }
  | { frequency: 'monthly'; day: number };

export interface NotificationSettings {
  /** Avisos automáticos: listagem rápida perto de vencer e muito tempo sem comprar. */
  enabled: boolean;
  /** Hora do dia (0 a 23) em que todos os avisos chegam. */
  hour: number;
  /** Lembrete de compra que não depende de uma lista salva (ex.: "toda sexta"). */
  shoppingReminder: Reminder | null;
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  hour: 9,
  shoppingReminder: null,
};

/** O que abrir quando a pessoa toca na notificação. */
export type NotificationTarget =
  | { kind: 'savedList'; name: string }
  | { kind: 'quickLists' }
  | { kind: 'home' };

export type PlannedTrigger =
  | { type: 'date'; date: number }
  | { type: 'daily'; hour: number }
  | { type: 'weekly'; weekday: number; hour: number }
  | { type: 'monthly'; day: number; hour: number };

export interface PlannedNotification {
  id: string;
  title: string;
  body: string;
  trigger: PlannedTrigger;
  target: NotificationTarget;
}

/** Mesmo dia de `ts`, na hora cheia `hour`. */
const atHour = (ts: number, hour: number) => {
  const d = new Date(ts);
  d.setHours(hour, 0, 0, 0);
  return d.getTime();
};

const repeating = (reminder: Reminder, hour: number): PlannedTrigger => {
  switch (reminder.frequency) {
    case 'daily': return { type: 'daily', hour };
    case 'weekly': return { type: 'weekly', weekday: reminder.weekday, hour };
    case 'monthly': return { type: 'monthly', day: Math.min(MAX_MONTH_DAY, Math.max(1, reminder.day)), hour };
  }
};

/** Texto curto da repetição: "todo dia", "toda sexta", "todo dia 5". */
export const describeReminder = (reminder: Reminder): string => {
  switch (reminder.frequency) {
    case 'daily': return 'todo dia';
    case 'weekly': return `${reminder.weekday === 0 || reminder.weekday === 6 ? 'todo' : 'toda'} ${WEEKDAYS[reminder.weekday]}`;
    case 'monthly': return `todo dia ${reminder.day}`;
  }
};

/**
 * Lembrete sugerido pelo ritmo de compra: semanal no dia em que a pessoa costuma comprar,
 * ou mensal para quem compra de mês em mês. Quem compra quase todo dia não precisa de lembrete.
 */
export const suggestReminder = (purchases: PurchaseRecord[], now: number): Reminder | null => {
  const rhythm = purchaseRhythm(purchases, now);
  if (!rhythm || rhythm.everyDays <= 2) return null;
  if (rhythm.everyDays <= 20) return { frequency: 'weekly', weekday: rhythm.nextWeekday };
  const next = new Date(now + rhythm.daysUntil * DAY_MS);
  return { frequency: 'monthly', day: Math.min(MAX_MONTH_DAY, next.getDate()) };
};

interface PlanInput {
  notifications: NotificationSettings;
  expirationDays: number;
  quickLists: QuickList[];
  savedLists: { name: string; items: unknown[]; reminder?: Reminder | null }[];
  purchases: PurchaseRecord[];
  now: number;
}

/** Todas as notificações que devem estar agendadas agora. Agendar de novo substitui as anteriores. */
export const planNotifications = ({ notifications, expirationDays, quickLists, savedLists, purchases, now }: PlanInput): PlannedNotification[] => {
  const { hour } = notifications;
  const planned: PlannedNotification[] = [];
  const text = APP_STRINGS.notifications;

  if (notifications.enabled) {
    // Listagem rápida: um dia antes de vencer.
    for (const ql of quickLists) {
      if (!ql.timestamp) continue;
      const notifyAt = atHour(ql.timestamp + (expirationDays - 1) * DAY_MS, hour);
      if (notifyAt <= now) continue;
      planned.push({
        id: `quick-${ql.id}`,
        title: text.quickListTitle,
        body: text.quickListBody(ql.items.length),
        trigger: { type: 'date', date: notifyAt },
        target: { kind: 'quickLists' },
      });
    }

    // Muito tempo sem comprar: conta da última compra (ou de agora, se ainda não houve nenhuma).
    // Quem abre o app reagenda; se já passou do prazo, avisa no dia seguinte.
    const last = purchases.reduce<number | null>((max, r) => (max === null || r.finishedAt > max ? r.finishedAt : max), null);
    const rhythm = purchaseRhythm(purchases, now);
    const gap = rhythm ? rhythm.everyDays + INACTIVITY_GRACE_DAYS : INACTIVITY_DEFAULT_DAYS;
    let notifyAt = atHour((last ?? now) + gap * DAY_MS, hour);
    if (notifyAt <= now) notifyAt = atHour(now + DAY_MS, hour);
    planned.push({
      id: 'inactivity',
      title: text.inactivityTitle,
      body: last === null ? text.inactivityNeverBody : text.inactivityBody(Math.round((notifyAt - last) / DAY_MS)),
      trigger: { type: 'date', date: notifyAt },
      target: { kind: 'home' },
    });
  }

  if (notifications.shoppingReminder) {
    planned.push({
      id: 'shopping-reminder',
      title: text.shoppingTitle,
      body: text.shoppingBody,
      trigger: repeating(notifications.shoppingReminder, hour),
      target: { kind: 'home' },
    });
  }

  for (const list of savedLists) {
    if (!list.reminder) continue;
    planned.push({
      id: `list-${list.name}`,
      title: text.listTitle(list.name),
      body: text.listBody(list.items.length),
      trigger: repeating(list.reminder, hour),
      target: { kind: 'savedList', name: list.name },
    });
  }

  return planned;
};
