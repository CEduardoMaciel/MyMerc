import { GRUPOS, UNIDADES, groupEmojis, type Grupo, type Item, type Unidade } from '../constants/constants';
import type { ItemDraft } from './listOps';
import { formatQuantityWithUnit, normalizeKey } from './text';

/**
 * Texto da lista para compartilhar (WhatsApp, e-mail): título, total e os itens por categoria, na ordem fixa,
 * cada um com a quantidade. Quem recebe copia e cola na barra do MyMerc (ver parseSharedList).
 */
export const formatListForShare = (items: Item[], title = 'Lista de compras'): string => {
  const header = `🛒 *${title}* (${items.length} ${items.length === 1 ? 'item' : 'itens'})`;
  const sections = GRUPOS
    .map(grupo => {
      const inGroup = items.filter(i => i.grupo === grupo).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      if (inGroup.length === 0) return null;
      const lines = inGroup.map(i => `• ${i.name} — ${formatQuantityWithUnit(i.quantidade, i.unidade)}`);
      return [`${groupEmojis[grupo]} *${grupo}*`, ...lines].join('\n');
    })
    .filter((s): s is string => s !== null);
  return [header, ...sections, '_Feita no MyMerc. Copie e cole no seu MyMerc para importar._'].join('\n\n');
};

export interface SharedList {
  title: string;
  drafts: ItemDraft[];
}

const HEADER = /🛒\s*\*?(.+?)\*?\s*\(\d+\s+ite[mn]s?\)/;
const ITEM = /^\s*•\s*(.+?)(?:\s+[—–-]\s+(\d+(?:[.,]\d+)?)(?:\s*([a-z]+))?)?\s*$/i;

/** Linha de categoria ("🍽️ *Alimentício*"): sem asteriscos, termina no nome de uma categoria do app. */
const groupOf = (line: string): Grupo | undefined => {
  const key = normalizeKey(line.replace(/[*_]/g, ''));
  return GRUPOS.find(g => key === normalizeKey(g) || key.endsWith(` ${normalizeKey(g)}`));
};

/**
 * Lê de volta uma lista compartilhada pelo MyMerc (copiada do WhatsApp), mantendo categoria, quantidade e unidade.
 * Devolve null se o texto não tiver a cara dessa mensagem (aí vale a leitura de lista comum).
 * Aceita o texto sem os asteriscos e com o prefixo "[data] Nome:" de quando se copiam várias mensagens.
 */
export const parseSharedList = (text: string): SharedList | null => {
  const lines = text.split(/\r?\n/);
  const headerIndex = lines.findIndex(l => HEADER.test(l));
  if (headerIndex < 0) return null;
  const title = lines[headerIndex].match(HEADER)![1].trim();

  let grupo: Grupo | undefined;
  const drafts: ItemDraft[] = [];
  for (const line of lines.slice(headerIndex + 1)) {
    const item = line.match(ITEM);
    if (item) {
      const [, name, qty, unit] = item;
      const unidade = UNIDADES.find(u => u === unit?.toLowerCase()) as Unidade | undefined;
      const quantidade = qty ? Number(qty.replace(',', '.')) : 1;
      drafts.push({
        name: name.trim(),
        quantidade: quantidade > 0 ? quantidade : 1,
        unidade: unidade ?? 'un',
        grupo: grupo ?? 'Outros',
      });
      continue;
    }
    grupo = groupOf(line) ?? grupo;
  }
  return drafts.length > 0 ? { title, drafts } : null;
};
