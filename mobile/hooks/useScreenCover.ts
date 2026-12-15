import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

/** Tempo para o logo aparecer antes de montar o conteúdo pesado, que ocupa o app por um instante. */
const MOUNT_DELAY_MS = 60;
/** Tempo mínimo do logo, para ele não piscar quando a tela já está pronta. */
const MIN_COVER_MS = 450;
/** Se o aviso de "pronto" nunca vier, mostra a tela assim mesmo. */
const MAX_COVER_MS = 4000;

/**
 * Transição entre telas: o logo cobre a tela (ScreenLoader) até o conteúdo estar todo montado.
 * Ao sair, a tela já fica coberta para a volta.
 * `ready`: o conteúdo está montado. `active`: false enquanto outra coisa ocupa a tela (animação de abertura).
 */
export const useScreenCover = (ready: boolean, active = true) => {
  const [phase, setPhase] = useState<'waiting' | 'minimum' | 'expired'>('waiting');
  const [canMount, setCanMount] = useState(false);

  useFocusEffect(useCallback(() => {
    if (!active) return;
    const timers = [
      setTimeout(() => setCanMount(true), MOUNT_DELAY_MS),
      setTimeout(() => setPhase('minimum'), MIN_COVER_MS),
      setTimeout(() => setPhase('expired'), MAX_COVER_MS),
    ];
    return () => {
      timers.forEach(clearTimeout);
      setPhase('waiting');
    };
  }, [active]));

  const covered = !(phase === 'expired' || (phase === 'minimum' && ready));
  return { covered, canMount };
};
