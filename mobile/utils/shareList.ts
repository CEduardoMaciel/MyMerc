import { GRUPOS, groupEmojis, type Item } from '../constants/constants';
import { formatQuantityWithUnit } from './text';

/**
 * Texto da lista para compartilhar (WhatsApp, e-mail): título, total e os itens por categoria, na ordem fixa.
 * Quantidade 1 un fica de fora, como na tela.
 */
export const formatListForShare = (items: Item[], title = 'Lista de compras'): string => {
  const header = `🛒 *${title}* (${items.length} ${items.length === 1 ? 'item' : 'itens'})`;
  const sections = GRUPOS
    .map(grupo => {
      const inGroup = items.filter(i => i.grupo === grupo).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      if (inGroup.length === 0) return null;
      const lines = inGroup.map(i => {
        const qty = i.quantidade === 1 && i.unidade === 'un' ? '' : ` — ${formatQuantityWithUnit(i.quantidade, i.unidade)}`;
        return `• ${i.name}${qty}`;
      });
      return [`${groupEmojis[grupo]} *${grupo}*`, ...lines].join('\n');
    })
    .filter((s): s is string => s !== null);
  return [header, ...sections, '_Feita no MyMerc_'].join('\n\n');
};
