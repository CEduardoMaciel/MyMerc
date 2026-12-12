import React, { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import { AUTH_KEY, USER_CRED_KEY } from '../app/utils';
import { storageService } from '../services/storageService';
import { Item, QuickList } from '../constants/constants';

export interface UserSettings {
  theme: 'light' | 'dark';
  expirationDays: number;
}

interface AuthAndDataLoadingResult {
  isLoggedIn: boolean;
  isAuthLoading: boolean;
  userName: string;
  isUserContextLoaded: boolean;
  /** Carrega o perfil escolhido. Devolve as listagens rápidas dele, para a tela avisar que existem. */
  handleLoginSuccess: () => Promise<QuickList[]>;
  /**
   * Trocar perfil (RF07): volta à tela de perfis sem apagar o perfil padrão.
   * Se o app for fechado ali, a próxima abertura entra direto no último perfil.
   */
  handleSwitchProfile: () => void;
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
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [isUserContextLoaded, setIsUserContextLoaded] = useState(false);

  // These setters will be passed to the main component to update its state
  const [items, setItems] = useState<Item[]>([]);
  const [savedPurchases, setSavedPurchases] = useState<{ name: string; items: Item[]; }[]>([]);
  const [quickLists, setQuickLists] = useState<QuickList[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    theme: 'light',
    expirationDays: 7,
  });

  useEffect(() => {
    const loadAuth = async () => {
      try {
        try {
          await storageService.migrateFromSecureStore();
        } catch (error) {
          // Sem a migração, as leituras usam a cópia antiga do SecureStore e ela é tentada de novo na próxima abertura.
          console.error('Erro ao migrar armazenamento:', error);
        }

        const storedSettings = await storageService.getSettings<UserSettings>();
        if (storedSettings) setSettings(storedSettings);

        const auth = await SecureStore.getItemAsync(AUTH_KEY);

        if (auth === 'true') {
          const creds = await SecureStore.getItemAsync(USER_CRED_KEY);
          if (creds) {
            const parsed = JSON.parse(creds);
            const u = parsed?.u;
            if (u) {
              setUserName(u.charAt(0).toUpperCase() + u.slice(1));
              
              const items = await storageService.getActiveList(u);
              if (items) setItems(items);
              
              const saved = await storageService.getSavedPurchases(u);
              setSavedPurchases(saved);
              
              setQuickLists(await storageService.getQuickLists(u));

              setIsLoggedIn(true);
              setIsUserContextLoaded(true);
              return;
            }
          }
        }

        setIsLoggedIn(false);
        setIsUserContextLoaded(false);
      } catch (error) {
        console.error('Erro ao carregar sessão:', error);
        setIsLoggedIn(false);
      } finally {
        setIsAuthLoading(false);
      }
    };
    loadAuth();
  }, []);

  useEffect(() => {
    const persistActiveList = async () => {
      if (!isLoggedIn || !userName || !isUserContextLoaded) return;

      try {
        await storageService.saveActiveList(userName.toLowerCase(), items);
      } catch (error) {
        console.error('Erro ao salvar lista:', error);
      }
    };
    persistActiveList();
  }, [items, userName, isLoggedIn, isUserContextLoaded]);

  const handleLoginSuccess = async (): Promise<QuickList[]> => {
    try {
      await SecureStore.setItemAsync(AUTH_KEY, 'true');
      const creds = await SecureStore.getItemAsync(USER_CRED_KEY);
      if (creds) {
        const parsed = JSON.parse(creds);
        const u = parsed?.u;
        if (!u) throw new Error("Usuário não encontrado nas credenciais");
        setUserName(u.charAt(0).toUpperCase() + u.slice(1));

        const activeItems = await storageService.getActiveList(u);
        if (activeItems) setItems(activeItems);

        const saved = await storageService.getSavedPurchases(u);
        setSavedPurchases(saved);

        const loadedQuickLists = await storageService.getQuickLists(u);
        setQuickLists(loadedQuickLists);

        setIsLoggedIn(true);
        setIsUserContextLoaded(true);
        return loadedQuickLists;
      }
      setUserName('Admin');
      setIsLoggedIn(true);
      setIsUserContextLoaded(true);
    } catch (error) {
      console.error('Erro ao salvar login:', error);
    }
    return [];
  };

  const handleSwitchProfile = () => {
    setIsUserContextLoaded(false);
    setItems([]);
    setSavedPurchases([]);
    setQuickLists([]);
    setUserName('');
    setIsLoggedIn(false);
  };

  const handleDeleteQuickList = async (id: string) => {
    if (!userName) return;
    try {
      const updated = quickLists.filter(ql => ql.id !== id);
      setQuickLists(updated);
      await storageService.saveQuickLists(userName.toLowerCase(), updated);
    } catch (error) {
      console.error('Erro ao excluir listagem rápida:', error);
    }
  };

  const saveQuickLists = async (lists: QuickList[]) => {
    if (!userName) return;
    try {
      setQuickLists(lists);
      await storageService.saveQuickLists(userName.toLowerCase(), lists);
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
    isLoggedIn,
    isAuthLoading,
    userName,
    isUserContextLoaded,
    handleLoginSuccess,
    handleSwitchProfile,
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