import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { copiedListFrom, type CopiedList } from '../utils/shareList';

/**
 * Lista do MyMerc na área de transferência (copiada do WhatsApp, por exemplo).
 * Lê quando a tela ganha foco e quando o app volta para a frente, que é o caminho de quem
 * copia a mensagem em outro app e abre o MyMerc. Só olha o texto se houver texto copiado.
 */
export const useCopiedList = (): CopiedList | null => {
  const [copied, setCopied] = useState<CopiedList | null>(null);

  const read = useCallback(async () => {
    try {
      if (!(await Clipboard.hasStringAsync())) {
        setCopied(null);
        return;
      }
      const next = copiedListFrom(await Clipboard.getStringAsync());
      // Mesmo texto: mantém o objeto, para os banners não serem refeitos à toa.
      setCopied(prev => (prev?.id === next?.id ? prev : next));
    } catch (error) {
      console.error('Erro ao ler a área de transferência:', error);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    read();
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') read(); });
    return () => subscription.remove();
  }, [read]));

  return copied;
};
