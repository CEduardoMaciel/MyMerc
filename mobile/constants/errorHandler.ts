import { Alert } from 'react-native';
import { APP_STRINGS } from '../constants/strings';

/**
 * Centralizador de tratamento de erros do MyMerc.
 * Loga a falha no console com contexto e exibe um alerta amigável ao usuário.
 */
export const handleError = (error: unknown, context: string, userMessage?: string) => {
  // Log estruturado para debug
  console.error(`[ERROR][${context}]:`, error);

  // Feedback para o usuário
  Alert.alert(
    APP_STRINGS.errors.title,
    userMessage || APP_STRINGS.errors.generic
  );
};