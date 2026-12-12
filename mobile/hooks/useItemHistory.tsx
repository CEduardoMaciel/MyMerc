import React, { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Grupo, Item } from '../constants/constants';
import { storageService } from '../services/storageService';
import { recordCategory, recordItemUse, type ItemHistory } from '../utils/itemHistory';
import { useAuthAndDataLoading } from './useAuthAndDataLoading';

interface ItemHistoryContextValue {
  history: ItemHistory;
  /** Registra que o item foi adicionado a uma lista. */
  recordUse: (item: Pick<Item, 'name' | 'grupo' | 'unidade'>) => void;
  /** Grava a categoria corrigida pela pessoa. */
  recordGroup: (name: string, grupo: Grupo) => void;
}

const EMPTY: ItemHistory = {};

const ItemHistoryContext = createContext<ItemHistoryContextValue | null>(null);

/**
 * Histórico de itens do perfil atual (RF02 e RF03), compartilhado entre a lista e o modo compras.
 * Fica num contexto próprio para que as duas telas, abertas ao mesmo tempo, não gravem versões diferentes.
 */
export const ItemHistoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { userName, isUserContextLoaded } = useAuthAndDataLoading();
  const user = userName.toLowerCase();
  // O histórico guardado vem marcado com o perfil: ao trocar de perfil, o anterior nunca aparece nem é gravado no novo.
  const [stored, setStored] = useState<{ user: string; history: ItemHistory } | null>(null);
  const history = stored?.user === user ? stored.history : EMPTY;

  useEffect(() => {
    if (!isUserContextLoaded || !user) return;
    let active = true;
    storageService.getItemHistory(user)
      .then(h => { if (active) setStored({ user, history: h }); })
      .catch(error => console.error('Erro ao carregar histórico:', error));
    return () => { active = false; };
  }, [user, isUserContextLoaded]);

  const update = useCallback((change: (h: ItemHistory) => ItemHistory) => {
    setStored(prev => {
      // Só grava depois de carregar, para não sobrescrever o histórico salvo com um vazio.
      if (prev?.user !== user) return prev;
      const next = change(prev.history);
      storageService.saveItemHistory(user, next).catch(error => console.error('Erro ao salvar histórico:', error));
      return { user, history: next };
    });
  }, [user]);

  const recordUse = useCallback((item: Pick<Item, 'name' | 'grupo' | 'unidade'>) => update(h => recordItemUse(h, item)), [update]);
  const recordGroup = useCallback((name: string, grupo: Grupo) => update(h => recordCategory(h, name, grupo)), [update]);

  return (
    <ItemHistoryContext.Provider value={{ history, recordUse, recordGroup }}>
      {children}
    </ItemHistoryContext.Provider>
  );
};

export const useItemHistory = () => {
  const context = useContext(ItemHistoryContext);
  if (!context) throw new Error('useItemHistory deve ser usado dentro de um ItemHistoryProvider');
  return context;
};
