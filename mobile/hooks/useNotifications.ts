import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { notificationService, targetOf } from '../services/notifications';
import type { PurchaseRecord } from '../utils/purchaseHistory';
import { planNotifications, type NotificationTarget } from '../utils/reminders';
import { useAuthAndDataLoading } from './useAuthAndDataLoading';

/**
 * Mantém as notificações agendadas de acordo com o estado do app: listagens rápidas, listas salvas,
 * configurações e histórico de compras. Cada mudança reagenda tudo (o aviso de "tempo sem comprar"
 * é empurrado para a frente sempre que o app é usado).
 */
export const useNotificationSync = (purchases: PurchaseRecord[]) => {
  const { isLoading, settings, quickLists, savedPurchases } = useAuthAndDataLoading();
  const { notifications, expirationDays } = settings;

  useEffect(() => {
    if (isLoading) return;
    notificationService.sync(planNotifications({
      notifications, expirationDays, quickLists, savedLists: savedPurchases, purchases, now: Date.now(),
    }));
  }, [isLoading, notifications, expirationDays, quickLists, savedPurchases, purchases]);
};

/** Respostas já tratadas (a do app aberto pela notificação volta a ser lida a cada montagem). */
const handled = new Set<string>();
const responseKey = (r: Notifications.NotificationResponse) => `${r.notification.request.identifier}:${r.notification.date}`;

/**
 * Toque numa notificação: chama `onOpen` com o destino (lista salva, listagens rápidas ou a lista).
 * Vale para o app aberto pela notificação e para o app que já estava aberto.
 */
export const useNotificationResponse = (onOpen: (target: NotificationTarget) => void) => {
  const { isLoading } = useAuthAndDataLoading();
  // Sempre a versão mais recente do tratamento, sem refazer a inscrição a cada render.
  const latest = useRef(onOpen);
  useEffect(() => { latest.current = onOpen; });

  useEffect(() => {
    if (isLoading) return;
    const handle = (response: Notifications.NotificationResponse) => {
      const key = responseKey(response);
      if (handled.has(key)) return;
      handled.add(key);
      latest.current(targetOf(response));
    };
    Notifications.getLastNotificationResponseAsync()
      .then(response => { if (response) handle(response); })
      .catch(error => console.error('Erro ao ler a notificação tocada:', error));
    const subscription = Notifications.addNotificationResponseReceivedListener(handle);
    return () => subscription.remove();
  }, [isLoading]);
};
