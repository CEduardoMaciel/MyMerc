import { Share } from 'react-native';
import type { Item } from '../constants/constants';
import { formatListForShare } from '../utils/shareList';

/** Abre o compartilhamento do sistema (WhatsApp, e-mail...) com a lista em texto. Cancelar não é erro. */
export const shareList = async (items: Item[], title?: string) => {
  try {
    await Share.share({ message: formatListForShare(items, title) });
  } catch (error) {
    console.error('Erro ao compartilhar a lista:', error);
  }
};
