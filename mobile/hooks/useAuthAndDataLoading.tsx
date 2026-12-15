import React, { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import { LOCAL_USER } from '../app/utils';
import { DEFAULT_SETTINGS, withDefaults, type UserSettings } from '../utils/settings';
import { storageService, type SavedPurchase } from '../services/storageService';
import { Item, QuickList } from '../constants/constants';

export type { UserSettings } from '../utils/settings';
export { DEFAULT_SETTINGS, MAX_EXPIRATION_DAYS, MIN_EXPIRATION_DAYS } from '../utils/settings';

interface AuthAndDataLoadingResult {
  /** True enquanto os dados guardados são lidos na abertura do app. */
  isLoading: boolean;
  /** A animação de abertura já terminou (vale só até o app fechar). */
  hasEntered: boolean;
  /** Sai da tela de abertura. Devolve as listagens rápidas, para a tela avisar que existem. */
  enter: () => QuickList[];
  /** Itens que ficaram da última vez, à espera da resposta: manter ou descartar. Null: nada a perguntar. */
  draft: Item[] | null;
  /** Pergunta de novo sobre a lista atual (a pessoa voltou depois de muito tempo fora). */
  askAboutDraft: () => void;
  keepDraft: () => void;
  /** Apaga os itens e a compra em andamento, sem Desfazer. */
  discardDraft: () => Promise<void>;
  items: Item[];
  setItems: React.Dispatch<React.SetStateAction<Item[]>>;
  savedPurchases: SavedPurchase[];
  setSavedPurchases: React.Dispatch<React.SetStateAction<SavedPurchase[]>>;
  quickLists: QuickList[];
  setQuickLists: React.Dispatch<React.SetStateAction<QuickList[]>>;
  handleDeleteQuickList: (id: string) => Promise<void>;
  /** Substitui e grava as listagens rápidas (usado pelo Desfazer). */
  saveQuickLists: (lists: QuickList[]) => Promise<void>;
  settings: UserSettings;
  updateSettings: (newSettings: UserSettings) => Promise<void>;
}

const AuthAndDataContext = createContext<AuthAndDataLoadingResult | null>(null);

export const AuthAndDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);

  const [items, setItems] = useState<Item[]>([]);
  const [draftItems, setDraftItems] = useState<Item[] | null>(null);
  const [savedPurchases, setSavedPurchases] = useState<SavedPurchase[]>([]);
  const [quickLists, setQuickLists] = useState<QuickList[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const load = async () => {
      try {
        try {
          await storageService.migrateFromSecureStore();
          // Só depois da cópia do SecureStore: ela ainda precisa da lista de perfis para achar os dados.
          await storageService.migrateProfiles();
        } catch (error) {
          // Sem a migração, as leituras usam o que houver e ela é tentada de novo na próxima abertura.
          console.error('Erro ao migrar armazenamento:', error);
        }

        setSettings(withDefaults(await storageService.getSettings<Partial<UserSettings>>()));

        const activeItems = await storageService.getActiveList(LOCAL_USER);
        if (activeItems) {
          setItems(activeItems);
          // Continuam guardados até a pessoa responder se quer mantê-los.
          setDraftItems(activeItems);
        }
        setSavedPurchases(await storageService.getSavedPurchases(LOCAL_USER));
        setQuickLists(await storageService.getQuickLists(LOCAL_USER));
        setIsDataLoaded(true);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    // Só grava depois de carregar, para não sobrescrever a lista salva com uma vazia.
    if (!isDataLoaded) return;
    storageService.saveActiveList(LOCAL_USER, items)
      .catch(error => console.error('Erro ao salvar lista:', error));
  }, [items, isDataLoaded]);

  const enter = (): QuickList[] => {
    setHasEntered(true);
    return quickLists;
  };

  // Qualquer mudança na lista já responde à pergunta: a pessoa está usando a lista.
  const draft = draftItems !== null && draftItems === items && items.length > 0 ? draftItems : null;

  const askAboutDraft = useCallback(() => setDraftItems(items), [items]);
  const keepDraft = useCallback(() => setDraftItems(null), []);

  const discardDraft = useCallback(async () => {
    setDraftItems(null);
    setItems([]);
    try {
      await storageService.clearShoppingSession(LOCAL_USER);
    } catch (error) {
      console.error('Erro ao descartar a compra em andamento:', error);
    }
  }, []);

  const handleDeleteQuickList = async (id: string) => {
    try {
      const updated = quickLists.filter(ql => ql.id !== id);
      setQuickLists(updated);
      await storageService.saveQuickLists(LOCAL_USER, updated);
    } catch (error) {
      console.error('Erro ao excluir listagem rápida:', error);
    }
  };

  const saveQuickLists = async (lists: QuickList[]) => {
    try {
      setQuickLists(lists);
      await storageService.saveQuickLists(LOCAL_USER, lists);
    } catch (error) {
      console.error('Erro ao salvar listagens rápidas:', error);
    }
  };

  const updateSettings = async (newSettings: UserSettings) => {
    try {
      setSettings(newSettings);
      await storageService.saveSettings(newSettings);
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    }
  };

  const value = {
    isLoading,
    hasEntered,
    enter,
    draft,
    askAboutDraft,
    keepDraft,
    discardDraft,
    items,
    setItems,
    savedPurchases,
    setSavedPurchases,
    quickLists,
    setQuickLists,
    handleDeleteQuickList,
    saveQuickLists,
    settings,
    updateSettings,
  };

  return (
    <AuthAndDataContext.Provider value={value}>
      {children}
    </AuthAndDataContext.Provider>
  );
};

export const useAuthAndDataLoading = () => {
  const context = useContext(AuthAndDataContext);
  if (!context) throw new Error('useAuthAndDataLoading deve ser usado dentro de um AuthAndDataProvider');
  return context;
};