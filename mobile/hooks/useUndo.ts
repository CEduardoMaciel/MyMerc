import { useCallback, useEffect, useRef, useState } from 'react';
import type { MaterialIcons } from '@expo/vector-icons';
import { APP_STRINGS } from '../constants/strings';
import { haptics } from '../services/haptics';

export const SNACKBAR_DURATION_MS = 5000;

export interface SnackbarAction {
  icon: keyof typeof MaterialIcons.glyphMap;
  accessibilityLabel: string;
  onPress: () => void;
}

export interface SnackbarState {
  /** Muda a cada aviso, para reiniciar a animação mesmo quando a mensagem se repete. */
  id: number;
  message: string;
  action?: SnackbarAction;
}

/**
 * Aviso no rodapé com uma ação, que some em 5 segundos (princípio "agir e permitir desfazer").
 * Só existe um aviso por vez: um novo substitui o anterior, e a ação anterior fica definitiva.
 */
export const useUndo = () => {
  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextId = useRef(1);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const dismiss = useCallback(() => {
    clearTimer();
    setSnackbar(null);
  }, []);

  const show = useCallback((message: string, action?: SnackbarAction) => {
    clearTimer();
    setSnackbar({ id: nextId.current++, message, action });
    timer.current = setTimeout(() => setSnackbar(null), SNACKBAR_DURATION_MS);
  }, []);

  /** Mostra o aviso com o botão Desfazer, que executa `restore`. */
  const showUndo = useCallback((message: string, restore: () => void) => {
    show(message, {
      icon: 'undo',
      accessibilityLabel: APP_STRINGS.buttons.undo,
      onPress: () => {
        restore();
        haptics.medium();
        dismiss();
      },
    });
  }, [show, dismiss]);

  useEffect(() => clearTimer, []);

  return { snackbar, show, showUndo, dismiss };
};
