import { Share } from 'react-native';
import type { Item } from '../constants/constants';
import { formatListForShare, formatPurchaseResult, type PurchaseResult } from '../utils/shareList';

/** Abre o compartilhamento do sistema (WhatsApp, e-mail...) com a lista em texto. Cancelar não é erro. */
export const shareList = async (items: Item[], title?: string) => {
  try {
    await Share.share({ message: formatListForShare(items, title) });
  } catch (error) {
    console.error('Erro ao compartilhar a lista:', error);
  }
};

/** Compartilha o resultado da compra (comprados, não encontrados, não procurados e extras). */
export const sharePurchaseResult = async (result: PurchaseResult) => {
  try {
    await Share.share({ message: formatPurchaseResult(result) });
  } catch (error) {
    console.error('Erro ao compartilhar o resultado da compra:', error);
  }
};
