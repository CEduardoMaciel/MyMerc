import React, { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { LOCAL_USER } from '../app/utils';
import { storageService } from '../services/storageService';
import { Item, QuickList } from '../constants/constants';

export interface UserSettings {
  theme: 'light' | 'dark';
  expirationDays: number;
}

interface AuthAndDataLoadingResult {
  /** True enquanto os dados guardados são lidos na abertura do app. */
  isLoading: boolean;
  /** A pessoa já tocou em Entrar na tela de abertura (vale só até o app fechar). */
  hasEntered: boolean;
  /** Sai da tela de abertura. Devolve as listagens rápidas, para a tela avisar que existem. */
  enter: () => QuickList[];
  items: Item[];
  setItems: React.Dispatch<React.SetStateAction<Item[]>>;
  savedPurchases: { name: string; items: Item[]; }[];
  setSavedPurchases: React.Dispatch<React.SetStateAction<{ name: string; items: Item[]; }[]>>;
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
  const [savedPurchases, setSavedPurchases] = useState<{ name: string; items: Item[]; }[]>([]);
  const [quickLists, setQuickLists] = useState<QuickList[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    theme: 'light',
    expirationDays: 7,
  });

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

        const storedSettings = await storageService.getSettings<UserSettings>();
        if (storedSettings) setSettings(storedSettings);

        const activeItems = await storageService.getActiveList(LOCAL_USER);
        if (activeItems) setItems(activeItems);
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