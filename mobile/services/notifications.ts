import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { APP_STRINGS } from '../constants/strings';
import type { NotificationTarget, PlannedNotification, PlannedTrigger } from '../utils/reminders';

/**
 * Notificações locais: o próprio celular agenda e dispara, sem servidor e sem enviar dados para fora.
 * O app é o único a agendar, então sincronizar apaga tudo e agenda de novo o que o plano mandar.
 */

const CHANNEL_ID = 'lembretes';

let configured = false;

/**
 * Canal próprio do Android ("Lembretes"). Se o celular recusar criá-lo (o Expo Go às vezes recusa),
 * as notificações vão para o canal padrão: o lembrete chega do mesmo jeito.
 */
let channelReady: Promise<boolean> = Promise.resolve(false);

const toTrigger = (trigger: PlannedTrigger, useChannel: boolean): Notifications.NotificationTriggerInput => {
  const channelId = useChannel ? CHANNEL_ID : undefined;
  switch (trigger.type) {
    case 'date':
      return { type: Notifications.SchedulableTriggerInputTypes.DATE, date: trigger.date, channelId };
    case 'daily':
      return { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: trigger.hour, minute: 0, channelId };
    case 'weekly':
      // No expo-notifications, 1 = domingo; no app, 0 = domingo (Date.getDay).
      return { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: trigger.weekday + 1, hour: trigger.hour, minute: 0, channelId };
    case 'monthly':
      return { type: Notifications.SchedulableTriggerInputTypes.MONTHLY, day: trigger.day, hour: trigger.hour, minute: 0, channelId };
  }
};

/** Agendamentos em andamento: uma sincronização nova espera a anterior, para não misturar as duas. */
let pending: Promise<void> = Promise.resolve();

export const notificationService = {
  /** Uma vez ao abrir o app: mostra a notificação mesmo com o app aberto e cria o canal do Android. */
  configure() {
    if (configured) return;
    configured = true;
    Notifications.setNotificationHandler({
      handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
    });
    if (Platform.OS === 'android') {
      channelReady = Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: APP_STRINGS.notifications.channel,
        importance: AndroidImportance.DEFAULT,
      })
        .then(channel => channel !== null)
        .catch(error => {
          console.warn('Canal de notificações próprio indisponível; usando o padrão.', error);
          return false;
        });
    }
  },

  async isGranted(): Promise<boolean> {
    try {
      return (await Notifications.getPermissionsAsync()).granted;
    } catch {
      return false;
    }
  },

  /** Pede a permissão só quando a pessoa liga um aviso. Devolve se pode notificar. */
  async requestPermission(): Promise<boolean> {
    try {
      const current = await Notifications.getPermissionsAsync();
      if (current.granted) return true;
      if (!current.canAskAgain) return false;
      return (await Notifications.requestPermissionsAsync()).granted;
    } catch (error) {
      console.error('Erro ao pedir permissão de notificação:', error);
      return false;
    }
  },

  /** Deixa agendadas exatamente as notificações do plano. Sem permissão, não faz nada. */
  sync(planned: PlannedNotification[]): Promise<void> {
    pending = pending.then(async () => {
      try {
        if (!(await notificationService.isGranted())) return;
        const useChannel = await channelReady;
        await Notifications.cancelAllScheduledNotificationsAsync();
        for (const n of planned) {
          try {
            await Notifications.scheduleNotificationAsync({
              identifier: n.id,
              content: { title: n.title, body: n.body, data: { target: n.target } },
              trigger: toTrigger(n.trigger, useChannel),
            });
          } catch (error) {
            console.warn(`Não foi possível agendar a notificação ${n.id}:`, error);
          }
        }
      } catch (error) {
        console.warn('Não foi possível atualizar as notificações:', error);
      }
    });
    return pending;
  },
};

/** Para onde a notificação tocada deve levar. */
export const targetOf = (response: Notifications.NotificationResponse): NotificationTarget => {
  const target = response.notification.request.content.data?.target as NotificationTarget | undefined;
  return target && typeof target === 'object' && 'kind' in target ? target : { kind: 'home' };
};
