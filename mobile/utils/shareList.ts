import { GRUPOS, UNIDADES, groupEmojis, type Grupo, type Item, type Unidade } from '../constants/constants';
import type { ItemDraft } from './listOps';
import { reasonLabel } from './notBoughtReason';
import { formatQuantityWithUnit, normalizeKey } from './text';

/**
 * Texto da lista para compartilhar (WhatsApp, e-mail): título, total e os itens por categoria, na ordem fixa,
 * cada um com a quantidade. Quem recebe copia a mensagem e o MyMerc oferece importar (ver copiedListFrom).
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
  return [header, ...sections, '_Feita no MyMerc. Copie esta mensagem e abra o MyMerc para importar._'].join('\n\n');
};

/** Itens da compra, separados pelo que aconteceu com cada um no mercado. */
export interface PurchaseResult {
  confirmed: Item[];
  /** Todos os que ficaram sem comprar. O motivo (item.motivo), se houver, vai ao lado do item. */
  notBought: Item[];
}

const itemLines = (items: Item[]) =>
  [...items].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')).map(i => {
    const reason = reasonLabel(i.motivo);
    return `• ${i.name} — ${formatQuantityWithUnit(i.quantidade, i.unidade)}${reason ? ` (${reason.toLowerCase()})` : ''}`;
  });

/**
 * Resultado da compra para mandar a quem pediu a lista: o que foi comprado, o que não foi
 * (com o motivo, se informado) e o que foi levado a mais (extras, fora da lista).
 * O cabeçalho é diferente do da lista, para o MyMerc de quem recebe não oferecer importar esta mensagem.
 */
export const formatPurchaseResult = ({ confirmed, notBought }: PurchaseResult): string => {
  const extras = confirmed.filter(i => i.isTemp);
  const bought = confirmed.filter(i => !i.isTemp);
  const fromList = bought.length + notBought.filter(i => !i.isTemp).length;
  const header = `🛒 *Resultado da compra*\nComprei ${bought.length} de ${fromList} ${fromList === 1 ? 'item' : 'itens'} da lista`;
  const sections = ([
    ['✅ *Comprei*', bought],
    ['❌ *Não comprei*', notBought],
    ['⭐ *Levei a mais*', extras],
  ] as const)
    .filter(([, items]) => items.length > 0)
    .map(([title, items]) => [title, ...itemLines(items)].join('\n'));
  return [header, ...sections, '_Feito no MyMerc._'].join('\n\n');
};

export interface SharedList {
  title: string;
  drafts: ItemDraft[];
}

/** Lista compartilhada encontrada na área de transferência. O id muda quando a lista (título ou itens) muda. */
export interface CopiedList {
  id: string;
  list: SharedList;
}

/** Hash curto do texto (djb2), para reconhecer o mesmo texto copiado sem guardá-lo. */
const hashText = (text: string): string => {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};

/**
 * Lê o texto copiado como lista do MyMerc. Null se não for uma.
 * O id vem do conteúdo (título e itens), não do texto: a mesma lista copiada de novo, com outra data
 * ou espaços a mais, é reconhecida como já vista.
 */
export const copiedListFrom = (text: string): CopiedList | null => {
  const list = parseSharedList(text);
  if (!list) return null;
  const content = [normalizeKey(list.title), ...list.drafts.map(d => `${normalizeKey(d.name)}|${d.quantidade}|${d.unidade}|${d.grupo}`)].join('\n');
  return { id: `clipboard-${hashText(content)}`, list };
};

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
