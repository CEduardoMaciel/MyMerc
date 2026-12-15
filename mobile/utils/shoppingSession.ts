import type { Grupo, Item } from '../constants/constants';
import type { NotBoughtReason } from './notBoughtReason';

/** `not_purchased` é o item deixado para "Comprar depois" (antes, "Não encontrados"). O valor fica gravado no aparelho. */
export type ResolvedStatus = 'confirmed' | 'not_purchased';

/**
 * Progresso salvo do modo compras (RF06, "Sair no meio da compra").
 * Guarda só o que muda durante a compra: o estado de cada item, quantidades alteradas e os itens extras.
 */
export interface ShoppingSession {
  /** Itens resolvidos, por id. Itens ausentes estão pendentes. */
  statuses: Record<string, ResolvedStatus>;
  /** Quantidades alteradas durante a compra, por id (itens da lista original). */
  quantities: Record<string, number>;
  /** Itens adicionados durante a compra (com estrela). Não afetam a lista original. */
  extras: Item[];
  /** Motivo de não ter comprado, por id, se a pessoa escolheu um. */
  reasons?: Record<string, NotBoughtReason>;
  /** Quando a primeira mudança da compra aconteceu (para mostrar a duração ao finalizar). */
  startedAt?: number;
}

/** Marca o início da compra na primeira mudança. */
export const markStarted = (session: ShoppingSession, now: number): ShoppingSession =>
  session.startedAt ? session : { ...session, startedAt: now };

export const emptySession = (): ShoppingSession => ({ statuses: {}, quantities: {}, extras: [] });

/**
 * Ajusta uma sessão salva à lista atual. Estados de itens que saíram da lista são descartados.
 * Se nenhum item da sessão existe mais (a lista foi trocada), a sessão inteira é antiga e começa do zero.
 */
export const reconcileSession = (session: ShoppingSession | null, list: Item[]): ShoppingSession => {
  if (!session) return emptySession();
  const ids = new Set(list.map(i => i.id));
  const trackedIds = [...Object.keys(session.statuses), ...Object.keys(session.quantities)].filter(id => !session.extras.some(e => e.id === id));
  if (trackedIds.length > 0 && !trackedIds.some(id => ids.has(id))) return emptySession();

  const keep = (id: string) => ids.has(id) || session.extras.some(e => e.id === id);
  return {
    statuses: Object.fromEntries(Object.entries(session.statuses).filter(([id]) => keep(id))),
    quantities: Object.fromEntries(Object.entries(session.quantities).filter(([id]) => ids.has(id))),
    extras: session.extras,
    ...(session.reasons && { reasons: Object.fromEntries(Object.entries(session.reasons).filter(([id]) => keep(id))) }),
    startedAt: session.startedAt,
  };
};

/** Escolhe ou tira (null) o motivo de um item não comprado. Não muda o estado dele na compra. */
export const setItemReason = (session: ShoppingSession, id: string, reason: NotBoughtReason | null): ShoppingSession => {
  const reasons = { ...session.reasons };
  if (reason === null) delete reasons[id]; else reasons[id] = reason;
  return { ...session, reasons };
};

/** Itens da compra: a lista original com estado e quantidade da sessão, seguida dos extras. */
export const buildShoppingItems = (list: Item[], session: ShoppingSession): Item[] =>
  [...list, ...session.extras].map(item => ({
    ...item,
    quantidade: session.quantities[item.id] ?? item.quantidade,
    status: session.statuses[item.id] ?? 'pending',
    motivo: session.reasons?.[item.id],
  }));

export const setItemStatus = (session: ShoppingSession, id: string, status: ResolvedStatus | 'pending'): ShoppingSession => {
  const statuses = { ...session.statuses };
  if (status === 'pending') delete statuses[id]; else statuses[id] = status;
  if (session.reasons?.[id] === undefined) return { ...session, statuses };
  // O item mudou de situação: o motivo antigo não vale mais.
  const reasons = { ...session.reasons };
  delete reasons[id];
  return { ...session, statuses, reasons };
};

export const setSessionQuantity = (session: ShoppingSession, id: string, quantidade: number): ShoppingSession =>
  session.extras.some(e => e.id === id)
    ? { ...session, extras: session.extras.map(e => (e.id === id ? { ...e, quantidade } : e)) }
    : { ...session, quantities: { ...session.quantities, [id]: quantidade } };

export const setExtras = (session: ShoppingSession, extras: Item[]): ShoppingSession => ({ ...session, extras });

/**
 * Aplica à compra uma nova versão de todos os itens (lista original + extras), vinda da barra de entrada.
 * Itens da lista original só mudam de quantidade (RF01: item repetido soma no que já existe);
 * os demais são os extras.
 */
export const applyShoppingItems = (session: ShoppingSession, list: Item[], next: Item[]): ShoppingSession => {
  const original = new Map(list.map(i => [i.id, i]));
  const quantities = { ...session.quantities };
  for (const item of next) {
    const base = original.get(item.id);
    if (!base) continue;
    if (item.quantidade === base.quantidade) delete quantities[item.id]; else quantities[item.id] = item.quantidade;
  }
  return { ...session, quantities, extras: next.filter(i => !original.has(i.id)) };
};

export const removeExtra = (session: ShoppingSession, id: string): ShoppingSession => {
  const statuses = { ...session.statuses };
  delete statuses[id];
  return { ...session, statuses, extras: session.extras.filter(e => e.id !== id) };
};

export interface ShoppingProgress {
  total: number;
  /** Comprados (no carrinho). É o número do texto "8 de 20 no carrinho". */
  inCart: number;
  /** Comprados + deixados para depois. É o que enche a barra de progresso. */
  resolved: number;
  notFound: number;
  allResolved: boolean;
}

export const getProgress = (items: Item[]): ShoppingProgress => {
  const inCart = items.filter(i => i.status === 'confirmed').length;
  const notFound = items.filter(i => i.status === 'not_purchased').length;
  const resolved = inCart + notFound;
  return { total: items.length, inCart, resolved, notFound, allResolved: items.length > 0 && resolved === items.length };
};

export interface ShoppingSection {
  key: string;
  /** Categoria (itens a pegar) ou null para a seção "No carrinho". */
  grupo: Grupo | null;
  count: number;
  collapsed: boolean;
  data: Item[];
}

export const CART_SECTION_KEY = 'cart';

/**
 * Seções do modo compras (RF06): itens pendentes por categoria, na ordem fixa, e no fim a seção "No carrinho".
 * Um grupo sem pendentes some da parte de cima (se recolhe sozinho). Os de Comprar depois ficam fora (painel próprio).
 */
export const buildShoppingSections = (
  items: Item[],
  sortBy: 'none' | 'alphabetical',
  collapsed: ReadonlySet<string>,
  order: readonly Grupo[],
  /** Itens recém-marcados que ainda aparecem no grupo durante o atraso de meio segundo. */
  settling: ReadonlySet<string> = new Set(),
): ShoppingSection[] => {
  const sort = (list: Item[]) => (sortBy === 'alphabetical' ? [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')) : list);
  const pending = items.filter(i => i.status === 'pending' || settling.has(i.id));
  const cart = items.filter(i => i.status === 'confirmed' && !settling.has(i.id));

  const sections: ShoppingSection[] = order
    .map(grupo => {
      const data = sort(pending.filter(i => i.grupo === grupo));
      const isCollapsed = collapsed.has(grupo);
      return { key: grupo, grupo, count: data.length, collapsed: isCollapsed, data: isCollapsed ? [] : data };
    })
    .filter(s => s.count > 0);

  if (cart.length > 0) {
    const isCollapsed = collapsed.has(CART_SECTION_KEY);
    sections.push({ key: CART_SECTION_KEY, grupo: null, count: cart.length, collapsed: isCollapsed, data: isCollapsed ? [] : sort(cart) });
  }
  return sections;
};

// ---- Desfazer no modo compras ----
// Como na lista: cada Desfazer reverte só a própria ação, sobre a compra de agora.

/** Devolve um extra excluído, na posição e com o estado que tinha. */
export const restoreExtra = (session: ShoppingSession, extra: Item, index: number, status?: ResolvedStatus): ShoppingSession => {
  if (session.extras.some(e => e.id === extra.id)) return session;
  const extras = [...session.extras];
  extras.splice(Math.min(index, extras.length), 0, extra);
  return setItemStatus({ ...session, extras }, extra.id, status ?? 'pending');
};

/**
 * Desfaz "Recomeçar compra": volta o que estava marcado antes, sem perder o que foi marcado depois
 * (o que mudou depois vale mais).
 */
export const restoreRestartedSession = (session: ShoppingSession, before: ShoppingSession): ShoppingSession => ({
  statuses: { ...before.statuses, ...session.statuses },
  quantities: { ...before.quantities, ...session.quantities },
  extras: [...before.extras, ...session.extras.filter(e => !before.extras.some(b => b.id === e.id))],
  ...((before.reasons || session.reasons) && { reasons: { ...before.reasons, ...session.reasons } }),
  startedAt: before.startedAt ?? session.startedAt,
});
