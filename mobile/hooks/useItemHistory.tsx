import React, { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Grupo, Item } from '../constants/constants';
import { storageService } from '../services/storageService';
import { recordCategory, recordItemUse, type ItemHistory } from '../utils/itemHistory';
import { LOCAL_USER } from '../app/utils';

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
 * Histórico de itens (RF02 e RF03), compartilhado entre a lista e o modo compras.
 * Fica num contexto próprio para que as duas telas, abertas ao mesmo tempo, não gravem versões diferentes.
 */
export const ItemHistoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Null até o histórico guardado ser lido.
  const [stored, setStored] = useState<ItemHistory | null>(null);
  const history = stored ?? EMPTY;

  useEffect(() => {
    let active = true;
    storageService.getItemHistory(LOCAL_USER)
      .then(h => { if (active) setStored(h); })
      .catch(error => console.error('Erro ao carregar histórico:', error));
    return () => { active = false; };
  }, []);

  const update = useCallback((change: (h: ItemHistory) => ItemHistory) => {
    setStored(prev => {
      // Só grava depois de carregar, para não sobrescrever o histórico salvo com um vazio.
      if (prev === null) return prev;
      const next = change(prev);
      storageService.saveItemHistory(LOCAL_USER, next).catch(error => console.error('Erro ao salvar histórico:', error));
      return next;
    });
  }, []);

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
