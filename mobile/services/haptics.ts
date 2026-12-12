import * as Haptics from 'expo-haptics';

/**
 * Vibrações do app (RF07), com três intensidades fixas:
 * - light: adicionar item, tocar em + e −, marcar item no carrinho
 * - medium: excluir item, mandar para não encontrados, desfazer
 * - success: todos os itens resolvidos no modo compras, compra finalizada
 * Falhas são ignoradas: vibrar nunca pode interromper uma ação.
 */
export const haptics = {
  light: () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); },
  medium: () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); },
  success: () => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); },
};
