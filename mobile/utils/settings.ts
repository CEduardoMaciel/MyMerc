import { DEFAULT_NOTIFICATION_SETTINGS, MAX_HOUR, MIN_HOUR, type NotificationSettings } from './reminders';

/** Configurações do app (valem para todas as listas). */
export interface UserSettings {
  theme: 'light' | 'dark';
  /** Dias até uma listagem rápida (Comprar depois) vencer. */
  expirationDays: number;
  notifications: NotificationSettings;
}

export const MIN_EXPIRATION_DAYS = 1;
export const MAX_EXPIRATION_DAYS = 60;

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  expirationDays: 7,
  notifications: DEFAULT_NOTIFICATION_SETTINGS,
};

/**
 * Completa e corrige as configurações guardadas: campos novos ganham o valor padrão
 * e valores fora do aceitável (ex.: expiração 0, hora 30) voltam ao padrão.
 */
export const withDefaults = (stored: Partial<UserSettings> | null | undefined): UserSettings => {
  const n: Partial<NotificationSettings> = stored?.notifications ?? {};
  const days = Number(stored?.expirationDays);
  const hour = Number(n.hour);
  return {
    theme: stored?.theme === 'dark' ? 'dark' : 'light',
    expirationDays: Number.isInteger(days) && days >= MIN_EXPIRATION_DAYS && days <= MAX_EXPIRATION_DAYS ? days : DEFAULT_SETTINGS.expirationDays,
    notifications: {
      enabled: typeof n.enabled === 'boolean' ? n.enabled : DEFAULT_NOTIFICATION_SETTINGS.enabled,
      hour: Number.isInteger(hour) && hour >= MIN_HOUR && hour <= MAX_HOUR ? hour : DEFAULT_NOTIFICATION_SETTINGS.hour,
      shoppingReminder: n.shoppingReminder ?? null,
    },
  };
};
