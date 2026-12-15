import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import {
  LOCAL_USER, USER_CRED_KEY, AUTH_KEY, PROFILES_KEY, SETTINGS_GLOBAL_KEY,
  getActiveListKey, getSavedKey, getQuickListsKey, getHistoryKey, getShoppingSessionKey, getBannerStateKey, getPurchaseHistoryKey,
} from '../app/utils';
import type { ShoppingSession } from '../utils/shoppingSession';
import type { ItemHistory } from '../utils/itemHistory';
import { emptyBannerState, type BannerState } from '../utils/banners';
import type { PurchaseRecord } from '../utils/purchaseHistory';
import type { Reminder } from '../utils/reminders';
import { Item, QuickList } from '../constants/constants';
import { normalizeItems } from '../utils/normalizeItem';

/**
 * Armazenamento:
 * - AsyncStorage: tudo (listas, listas salvas, listagens rápidas, históricos e configurações).
 *   O SecureStore limita cada valor a ~2 KB, pequeno demais para listas grandes.
 * - SecureStore: só restos de versões antigas, lidos pelas migrações abaixo.
 */

/** Marca no AsyncStorage que a cópia do SecureStore já foi feita. */
export const STORAGE_VERSION_KEY = 'storageVersion';
const STORAGE_VERSION = '2';

/** Lista salva. `reminder`: lembrete recorrente opcional para usar esta lista. */
export type SavedPurchase = { name: string; items: Item[]; reminder?: Reminder | null };

/** Lê do AsyncStorage. Se a chave ainda não existir lá, usa a cópia antiga do SecureStore. */
const readRaw = async (key: string): Promise<string | null> => {
  const value = await AsyncStorage.getItem(key);
  if (value !== null) return value;
  return SecureStore.getItemAsync(key);
};

const readJson = async <T>(key: string, fallback: T): Promise<T> => {
  const raw = await readRaw(key);
  return raw ? (JSON.parse(raw) as T) : fallback;
};

const writeJson = (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value));

/** Item de lista salva nunca é extra: listas salvas antes desta correção podiam trazer a estrela do modo compras. */
const normalizeSaved = (lists: any[]): SavedPurchase[] =>
  (Array.isArray(lists) ? lists : []).map(l => ({ ...l, items: normalizeItems(l?.items).map(i => ({ ...i, isTemp: false })) }));

const normalizeQuick = (lists: any[]): QuickList[] =>
  (Array.isArray(lists) ? lists : []).map(l => ({ ...l, items: normalizeItems(l?.items) }));

/** Perfis cujos dados podem estar no SecureStore: lista de perfis, perfil atual e o padrão Admin. */
const getKnownUsers = async (): Promise<string[]> => {
  const users = new Set<string>(['admin']);
  const profiles = await SecureStore.getItemAsync(PROFILES_KEY);
  if (profiles) (JSON.parse(profiles) as string[]).forEach(p => users.add(p));
  const creds = await SecureStore.getItemAsync(USER_CRED_KEY);
  if (creds) {
    const u = JSON.parse(creds)?.u;
    if (u) users.add(u);
  }
  return [...users];
};

/** Todas as chaves que guardam dados de um dono (antes, de um perfil). */
const USER_KEYS = [
  getActiveListKey, getSavedKey, getQuickListsKey, getHistoryKey,
  getShoppingSessionKey, getBannerStateKey, getPurchaseHistoryKey,
];

/** Copia uma chave do SecureStore para o AsyncStorage, confere a cópia e só então apaga a original. */
const migrateKey = async (key: string) => {
  const legacy = await SecureStore.getItemAsync(key);
  if (legacy === null) return;

  const current = await AsyncStorage.getItem(key);
  // Se já existe no AsyncStorage, aquele valor é o mais recente (foi gravado depois da atualização).
  if (current === null) {
    await AsyncStorage.setItem(key, legacy);
    if ((await AsyncStorage.getItem(key)) !== legacy) {
      throw new Error(`Falha ao conferir a cópia da chave ${key}`);
    }
  }
  await SecureStore.deleteItemAsync(key);
};

export const storageService = {
  /**
   * Na primeira abertura depois da atualização, move os dados do SecureStore para o AsyncStorage.
   * Se algo falhar, nada é apagado sem cópia e a migração é tentada de novo na próxima abertura.
   */
  async migrateFromSecureStore() {
    if ((await AsyncStorage.getItem(STORAGE_VERSION_KEY)) === STORAGE_VERSION) return;

    const users = await getKnownUsers();
    const keys = [
      SETTINGS_GLOBAL_KEY,
      ...users.flatMap(u => [getActiveListKey(u), getSavedKey(u), getQuickListsKey(u)]),
    ];
    for (const key of new Set(keys)) {
      await migrateKey(key);
    }
    await AsyncStorage.setItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
  },

  /**
   * O app deixou de ter perfis. Na primeira abertura depois disso, os dados do último perfil usado
   * passam a ser os dados do app (LOCAL_USER) e a sessão de perfis é apagada.
   * Não sobrescreve nada que já exista em LOCAL_USER; os dados dos outros perfis ficam onde estavam.
   */
  async migrateProfiles() {
    const creds = await SecureStore.getItemAsync(USER_CRED_KEY);
    const profiles = await SecureStore.getItemAsync(PROFILES_KEY);
    if (creds === null && profiles === null) return;

    let source = 'admin';
    try {
      source = JSON.parse(creds ?? 'null')?.u || source;
    } catch {
      // Credencial ilegível: usa o perfil padrão.
    }

    if (getActiveListKey(source) !== getActiveListKey(LOCAL_USER)) {
      for (const keyOf of USER_KEYS) {
        const to = keyOf(LOCAL_USER);
        if ((await AsyncStorage.getItem(to)) !== null) continue;
        const value = await readRaw(keyOf(source));
        if (value !== null) await AsyncStorage.setItem(to, value);
      }
    }

    for (const key of [USER_CRED_KEY, AUTH_KEY, PROFILES_KEY]) await SecureStore.deleteItemAsync(key);
  },

  async getActiveList(user: string): Promise<Item[] | null> {
    const data = await readJson<any[] | null>(getActiveListKey(user), null);
    return data ? normalizeItems(data) : null;
  },

  async saveActiveList(user: string, items: Item[]) {
    await writeJson(getActiveListKey(user), items);
  },

  /** Apaga também a cópia antiga do SecureStore: senão, se a migração falhou, a lista voltaria na próxima leitura. */
  async deleteActiveList(user: string) {
    await AsyncStorage.removeItem(getActiveListKey(user));
    await SecureStore.deleteItemAsync(getActiveListKey(user));
  },

  async getSavedPurchases(user: string): Promise<SavedPurchase[]> {
    return normalizeSaved(await readJson<any[]>(getSavedKey(user), []));
  },

  async savePurchases(user: string, lists: SavedPurchase[]) {
    await writeJson(getSavedKey(user), lists);
  },

  async getQuickLists(user: string): Promise<QuickList[]> {
    return normalizeQuick(await readJson<any[]>(getQuickListsKey(user), []));
  },

  async saveQuickLists(user: string, lists: QuickList[]) {
    await writeJson(getQuickListsKey(user), lists);
  },

  /** Histórico de itens (RF02). Só existe no AsyncStorage, não precisa de migração. */
  async getItemHistory(user: string): Promise<ItemHistory> {
    const raw = await AsyncStorage.getItem(getHistoryKey(user));
    return raw ? (JSON.parse(raw) as ItemHistory) : {};
  },

  async saveItemHistory(user: string, history: ItemHistory) {
    await writeJson(getHistoryKey(user), history);
  },

  /** Progresso do modo compras (RF06). Null quando não há compra em andamento. */
  async getShoppingSession(user: string): Promise<ShoppingSession | null> {
    const raw = await AsyncStorage.getItem(getShoppingSessionKey(user));
    if (!raw) return null;
    const session = JSON.parse(raw) as ShoppingSession;
    return { statuses: session.statuses ?? {}, quantities: session.quantities ?? {}, extras: normalizeItems(session.extras), ...(session.reasons && { reasons: session.reasons }), startedAt: session.startedAt };
  },

  async saveShoppingSession(user: string, session: ShoppingSession) {
    await writeJson(getShoppingSessionKey(user), session);
  },

  async clearShoppingSession(user: string) {
    await AsyncStorage.removeItem(getShoppingSessionKey(user));
  },

  /** O que a pessoa fez com os banners da tela inicial (dispensados e uso por tipo). */
  async getBannerState(user: string): Promise<BannerState> {
    const raw = await AsyncStorage.getItem(getBannerStateKey(user));
    if (!raw) return emptyBannerState();
    const state = JSON.parse(raw) as Partial<BannerState>;
    return { dismissed: state.dismissed ?? {}, stats: state.stats ?? {}, seenCopied: state.seenCopied ?? [] };
  },

  async saveBannerState(user: string, state: BannerState) {
    await writeJson(getBannerStateKey(user), state);
  },

  /** Compras finalizadas, da mais antiga para a mais recente. */
  async getPurchaseHistory(user: string): Promise<PurchaseRecord[]> {
    const raw = await AsyncStorage.getItem(getPurchaseHistoryKey(user));
    return raw ? (JSON.parse(raw) as PurchaseRecord[]) : [];
  },

  async savePurchaseHistory(user: string, records: PurchaseRecord[]) {
    await writeJson(getPurchaseHistoryKey(user), records);
  },

  async getSettings<T>(): Promise<T | null> {
    return readJson<T | null>(SETTINGS_GLOBAL_KEY, null);
  },

  async saveSettings(settings: unknown) {
    await writeJson(SETTINGS_GLOBAL_KEY, settings);
  },
};
