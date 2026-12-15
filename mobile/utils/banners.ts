import type { Item, QuickList } from '../constants/constants';
import type { ItemHistory, Suggestion } from './itemHistory';
import { normalizeKey } from './text';
import type { CopiedList, SharedList } from './shareList';
import { suggestReminder, type Reminder } from './reminders';
import { monthlyList, purchaseRhythm, weekdayItems, type PurchaseRecord, type PurchaseRecordItem } from './purchaseHistory';

/**
 * Banners da tela inicial: cartões que rolam para o lado com avisos, sugestões e atalhos.
 * Tudo aqui é função pura: entra o estado do app, sai a lista de banners já filtrada e ordenada.
 */

export const DAY_MS = 24 * 60 * 60 * 1000;

/** Uso mínimo para um item contar como "você sempre leva". */
export const FORGOTTEN_MIN_COUNT = 3;
/** Uso mínimo e dias fora da lista para um item contar como "está na hora de comprar". */
export const DUE_MIN_COUNT = 2;
export const DUE_MIN_DAYS = 10;
/** Depois disso o item deixou de ser comprado; não vale lembrar. */
export const DUE_MAX_DAYS = 90;
/** Itens por banner de sugestão. */
export const BANNER_ITEMS_LIMIT = 3;
/** Lista a partir deste tamanho merece o convite para ser salva. */
export const SAVE_CURRENT_MIN_ITEMS = 5;
/** Banners dinâmicos, no máximo. Listas salvas e dicas aparecem sempre, fora dessa conta. */
export const MAX_DYNAMIC_BANNERS = 4;
/** Dispensar esconde o banner por alguns dias. */
export const DISMISS_DAYS = 3;

/** Lista salva, no formato do armazenamento. */
export interface SavedListLike {
  name: string;
  items: Item[];
}

export interface Tip {
  /** Uso do app (padrão) ou incentivo a ir ao mercado: muda o título e o ícone. */
  about?: 'app' | 'market';
  id: string;
  text: string;
}

export interface DueSuggestion extends Suggestion {
  /** Dias desde que o item entrou na lista pela última vez. */
  days: number;
}

export type Banner =
  | { id: 'resume'; kind: 'resume'; inCart: number; total: number }
  | { id: string; kind: 'clipboard'; list: SharedList }
  | { id: string; kind: 'quickList'; list: QuickList }
  | { id: 'due'; kind: 'due'; items: DueSuggestion[] }
  | { id: 'forgotten'; kind: 'forgotten'; items: Suggestion[] }
  | { id: 'weekday'; kind: 'weekday'; weekday: number; items: Suggestion[] }
  | { id: 'rhythm'; kind: 'rhythm'; everyDays: number; daysUntil: number; nextWeekday: number }
  | { id: 'reminder'; kind: 'reminder'; reminder: Reminder; everyDays: number }
  | { id: 'monthly'; kind: 'monthly'; list: SavedListLike }
  | { id: 'save-current'; kind: 'saveCurrent'; itemCount: number }
  | { id: 'saved-lists'; kind: 'savedList'; lists: SavedListLike[] }
  | { id: 'tips'; kind: 'tip'; tips: Tip[] };

export type BannerKind = Banner['kind'];

/** O que a pessoa fez com os banners: os dispensados (até quando) e quanto cada tipo é usado ou dispensado. */
export interface BannerState {
  dismissed: Record<string, number>;
  stats: Partial<Record<BannerKind, { used: number; dismissed: number }>>;
  /** Listas copiadas já usadas ou descartadas (ids, da mais antiga para a mais nova): não voltam a ser avisadas. */
  seenCopied?: string[];
}

/** Quantas listas copiadas já vistas o app lembra. */
const MAX_SEEN_COPIED = 50;

/** A lista copiada foi usada ou descartada: some de vez, mesmo que continue na área de transferência. */
export const markCopiedSeen = (state: BannerState, id: string): BannerState => {
  const seen = (state.seenCopied ?? []).filter(s => s !== id);
  return { ...state, seenCopied: [...seen, id].slice(-MAX_SEEN_COPIED) };
};

export const emptyBannerState = (): BannerState => ({ dismissed: {}, stats: {} });

/**
 * Não podem ser dispensados: o banner das listas salvas (único caminho até elas) e o de dicas,
 * que fica sempre na faixa, para ela nunca ficar vazia.
 */
export const isDismissible = (banner: Banner) => banner.kind !== 'savedList' && banner.kind !== 'tip';

/** Banners fixos: sempre aparecem e não contam no limite dos dinâmicos. */
const isFixed = (banner: Banner) => !isDismissible(banner);

const toSuggestion = (key: string, entry: ItemHistory[string]): Suggestion => ({
  key, name: entry.name, grupo: entry.grupo, unidade: entry.unidade, count: entry.count, inList: false,
});

const byCountThenName = (a: Suggestion, b: Suggestion) => b.count - a.count || a.name.localeCompare(b.name, 'pt-BR');

/** Itens usados com frequência que estão fora da lista há um tempo ("Faz 12 dias que café não entra na lista"). */
export const findDueItems = (history: ItemHistory, listKeys: Set<string>, now: number, limit = BANNER_ITEMS_LIMIT): DueSuggestion[] =>
  Object.entries(history)
    .filter(([key, e]) => !listKeys.has(key) && e.count >= DUE_MIN_COUNT)
    .map(([key, e]) => ({ ...toSuggestion(key, e), days: Math.floor((now - e.lastUsed) / DAY_MS) }))
    .filter(s => s.days >= DUE_MIN_DAYS && s.days <= DUE_MAX_DAYS)
    .sort((a, b) => b.count - a.count || b.days - a.days)
    .slice(0, limit);

/** Itens que a pessoa sempre leva e que não estão na lista ("Você sempre leva pão e leite"). */
export const findForgottenItems = (history: ItemHistory, listKeys: Set<string>, exclude: Set<string>, limit = BANNER_ITEMS_LIMIT): Suggestion[] =>
  Object.entries(history)
    .filter(([key, e]) => !listKeys.has(key) && !exclude.has(key) && e.count >= FORGOTTEN_MIN_COUNT)
    .map(([key, e]) => toSuggestion(key, e))
    .sort(byCountThenName)
    .slice(0, limit);

/** A lista atual tem os mesmos itens (pelo nome) de uma lista salva. */
export const isSameList = (items: Item[], saved: SavedListLike) => {
  const a = new Set(items.map(i => normalizeKey(i.name)));
  const b = new Set(saved.items.map(i => normalizeKey(i.name)));
  return a.size === b.size && [...a].every(k => b.has(k));
};

/** Nome da lista do mês montada pelo app. */
export const MONTHLY_LIST_NAME = 'Lista do mês';

const fromRecordItem = (i: PurchaseRecordItem): Suggestion => ({
  key: i.key, name: i.name, grupo: i.grupo, unidade: i.unidade, count: 0, inList: false,
});

/** Prioridade fixa de cada tipo: o que é do momento vem primeiro. */
const BASE_PRIORITY: Record<BannerKind, number> = {
  resume: 100,
  // Acima de qualquer outro, mesmo com o ajuste do uso: lista recebida é o mais importante ao abrir o app.
  clipboard: 200,
  quickList: 90,
  due: 80,
  weekday: 78,
  forgotten: 75,
  rhythm: 72,
  reminder: 68,
  monthly: 65,
  saveCurrent: 60,
  savedList: 50,
  tip: 10,
};

/** Ajuste aprendido: tipos usados sobem, tipos dispensados descem. */
export const learnedBoost = (state: BannerState, kind: BannerKind) => {
  const s = state.stats[kind];
  if (!s) return 0;
  return Math.max(-30, Math.min(15, s.used * 3 - s.dismissed * 5));
};

export interface BuildBannersInput {
  items: Item[];
  /**
   * Lista usada para escolher as sugestões (padrão: `items`). A tela passa a lista de quando ganhou foco,
   * para um item adicionado pelo chip ficar com ✓ em vez de sumir do banner.
   */
  suggestionItems?: Item[];
  history: ItemHistory;
  savedLists: SavedListLike[];
  quickLists: QuickList[];
  /** Compras finalizadas do perfil (padrões por dia, ritmo e lista do mês). */
  purchases?: PurchaseRecord[];
  /** Já existe algum lembrete (de compra ou de lista salva): não sugere outro. */
  hasReminders?: boolean;
  /** Lista do MyMerc copiada (ex.: do WhatsApp), ainda não importada. */
  clipboard?: CopiedList | null;
  /** Progresso da compra em andamento, ou null se não há compra começada. */
  shopping: { inCart: number; total: number } | null;
  state: BannerState;
  tips: Tip[];
  maxSavedLists: number;
  now: number;
}

/** Todos os banners que caberiam agora, antes de tirar os dispensados e de aplicar o limite. */
const bannerCandidates = ({
  items, suggestionItems = items, history, savedLists, quickLists, purchases = [], clipboard, hasReminders = false, shopping, tips, maxSavedLists, now, state,
}: BuildBannersInput): Banner[] => {
  const listKeys = new Set(suggestionItems.map(i => normalizeKey(i.name)));
  const candidates: Banner[] = [];

  // Lista copiada: só se ainda não foi usada nem descartada; some quando todos os itens dela já estão na lista.
  if (clipboard && !state.seenCopied?.includes(clipboard.id)) {
    const current = new Set(items.map(i => normalizeKey(i.name)));
    if (clipboard.list.drafts.some(d => !current.has(normalizeKey(d.name)))) {
      candidates.push({ id: clipboard.id, kind: 'clipboard', list: clipboard.list });
    }
  }

  if (shopping && items.length > 0) candidates.push({ id: 'resume', kind: 'resume', ...shopping });

  for (const list of quickLists) candidates.push({ id: `quick-${list.id}`, kind: 'quickList', list });

  const due = findDueItems(history, listKeys, now);
  if (due.length > 0) candidates.push({ id: 'due', kind: 'due', items: due });

  const weekday = new Date(now).getDay();
  const dayItems = weekdayItems(purchases, weekday, new Set([...listKeys, ...due.map(d => d.key)]), BANNER_ITEMS_LIMIT).map(fromRecordItem);
  if (dayItems.length > 0) candidates.push({ id: 'weekday', kind: 'weekday', weekday, items: dayItems });

  const forgotten = findForgottenItems(history, listKeys, new Set([...due, ...dayItems].map(d => d.key)));
  if (forgotten.length > 0) candidates.push({ id: 'forgotten', kind: 'forgotten', items: forgotten });

  // Ritmo: só perto do dia previsto (véspera até uma semana de atraso).
  const rhythm = purchaseRhythm(purchases, now);
  if (rhythm && rhythm.daysUntil <= 1 && rhythm.daysUntil >= -7) candidates.push({ id: 'rhythm', kind: 'rhythm', ...rhythm });

  // Ritmo conhecido e nenhum lembrete ainda: sugere um, no dia em que a pessoa costuma comprar.
  const reminder = hasReminders ? null : suggestReminder(purchases, now);
  if (reminder && rhythm) candidates.push({ id: 'reminder', kind: 'reminder', reminder, everyDays: rhythm.everyDays });

  const monthly = monthlyList(purchases, now);
  const monthlyListLike = { name: MONTHLY_LIST_NAME, items: monthly };
  if (monthly.length > 0 && !isSameList(items, monthlyListLike) && !savedLists.some(l => isSameList(monthly, l))) {
    candidates.push({ id: 'monthly', kind: 'monthly', list: monthlyListLike });
  }

  if (items.length >= SAVE_CURRENT_MIN_ITEMS && savedLists.length < maxSavedLists && !savedLists.some(s => isSameList(items, s))) {
    candidates.push({ id: 'save-current', kind: 'saveCurrent', itemCount: items.length });
  }

  // Um banner só para todas as listas salvas; tocar nele abre o painel para escolher uma.
  if (savedLists.length > 0) candidates.push({ id: 'saved-lists', kind: 'savedList', lists: savedLists });

  // Banner de dicas: sempre presente; as dicas se revezam dentro dele.
  if (tips.length > 0) candidates.push({ id: 'tips', kind: 'tip', tips });
  return candidates;
};

const isHidden = (b: Banner, state: BannerState, now: number) => isDismissible(b) && (state.dismissed[b.id] ?? 0) > now;

/** Quantos banners estão escondidos agora por terem sido dispensados (e voltariam se restaurados). */
export const countDismissedBanners = (input: BuildBannersInput): number =>
  bannerCandidates(input).filter(b => isHidden(b, input.state, input.now)).length;

export const buildBanners = (input: BuildBannersInput): Banner[] => {
  const { state, now } = input;
  const visible = bannerCandidates(input).filter(b => !isHidden(b, state, now));
  const score = (b: Banner) => BASE_PRIORITY[b.kind] + learnedBoost(state, b.kind);
  // Ordenação estável: empates mantêm a ordem de entrada.
  const sorted = visible.map((b, i) => ({ b, i })).sort((x, y) => score(y.b) - score(x.b) || x.i - y.i).map(x => x.b);

  let dynamic = 0;
  return sorted.filter(b => isFixed(b) || ++dynamic <= MAX_DYNAMIC_BANNERS);
};

const bumpStat = (state: BannerState, kind: BannerKind, field: 'used' | 'dismissed'): BannerState['stats'] => {
  const current = state.stats[kind] ?? { used: 0, dismissed: 0 };
  return { ...state.stats, [kind]: { ...current, [field]: current[field] + 1 } };
};

/** Esconde o banner por alguns dias e ensina que esse tipo interessa menos. */
export const dismissBanner = (state: BannerState, banner: Banner, now: number): BannerState => {
  return {
    dismissed: { ...state.dismissed, [banner.id]: now + DISMISS_DAYS * DAY_MS },
    stats: bumpStat(state, banner.kind, 'dismissed'),
  };
};

/** Registra que a pessoa usou um banner desse tipo. */
export const recordBannerUse = (state: BannerState, kind: BannerKind): BannerState => ({
  ...state,
  stats: bumpStat(state, kind, 'used'),
});

/** Remove marcas de dispensa vencidas, para o estado salvo não crescer para sempre. */
export const pruneBannerState = (state: BannerState, now: number): BannerState => ({
  ...state,
  dismissed: Object.fromEntries(Object.entries(state.dismissed).filter(([, until]) => until > now)),
});

/**
 * "Mostrar avisos dispensados": os banners voltam na hora, e o app esquece que eles foram dispensados
 * (senão continuariam no fim da faixa). O que foi aprendido com o uso continua.
 */
export const restoreDismissedBanners = (state: BannerState): BannerState => ({
  dismissed: {},
  stats: Object.fromEntries(Object.entries(state.stats).map(([kind, s]) => [kind, { ...s, dismissed: 0 }])),
});
