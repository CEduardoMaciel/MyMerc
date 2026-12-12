import { useCallback, useMemo, useState } from 'react';
import { GRUPOS, type Grupo, type Item } from '../constants/constants';
import { APP_STRINGS } from '../constants/strings';
import { haptics } from '../services/haptics';
import {
  buildSections, decrementQuantity, incrementQuantity, removeItem, restoreClearedList, restoreItemAt, revertItemFields,
  setItemQuantity, type ItemDetailsChanges,
} from '../utils/listOps';
import { useItemHistory } from './useItemHistory';
import type { useUndo } from './useUndo';

interface UseShoppingListProps {
  items: Item[];
  setItems: React.Dispatch<React.SetStateAction<Item[]>>;
  sortBy: 'none' | 'alphabetical';
  undo: Pick<ReturnType<typeof useUndo>, 'showUndo'>;
}

/**
 * Lógica da tela da lista (RF04): grupos abertos que podem ser recolhidos, controle de quantidade,
 * excluir e limpar com Desfazer, e o painel de detalhes do item.
 */
export const useShoppingList = ({ items, setItems, sortBy, undo }: UseShoppingListProps) => {
  const { recordGroup } = useItemHistory();
  // Grupos recolhidos. Começa vazio: ao abrir o app, todos os grupos aparecem abertos.
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const [detailsId, setDetailsId] = useState<string | null>(null);

  const sections = useMemo(() => buildSections(items, sortBy, collapsed, GRUPOS), [items, sortBy, collapsed]);
  const detailsItem = useMemo(() => items.find(i => i.id === detailsId) ?? null, [items, detailsId]);

  const toggleGroup = useCallback((grupo: Grupo) => {
    setCollapsed(prev => {
      const next = new Set(prev);
      if (next.has(grupo)) next.delete(grupo); else next.add(grupo);
      return next;
    });
  }, []);

  /** Abre o grupo, para que um item recém-adicionado fique visível. */
  const expandGroup = useCallback((grupo: Grupo) => {
    setCollapsed(prev => {
      if (!prev.has(grupo)) return prev;
      const next = new Set(prev);
      next.delete(grupo);
      return next;
    });
  }, []);

  const increment = useCallback((item: Item) => {
    setItems(prev => setItemQuantity(prev, item.id, incrementQuantity(prev.find(i => i.id === item.id)?.quantidade ?? item.quantidade)));
    haptics.light();
  }, [setItems]);

  const decrement = useCallback((item: Item) => {
    setItems(prev => setItemQuantity(prev, item.id, decrementQuantity(prev.find(i => i.id === item.id)?.quantidade ?? item.quantidade)));
    haptics.light();
  }, [setItems]);

  const setQuantity = useCallback((item: Item, q: number) => {
    setItems(prev => setItemQuantity(prev, item.id, q));
  }, [setItems]);

  const deleteItem = useCallback((item: Item) => {
    const index = items.findIndex(i => i.id === item.id);
    const removed = items[index] ?? item;
    setItems(removeItem(items, item.id));
    setDetailsId(id => (id === item.id ? null : id));
    haptics.medium();
    undo.showUndo(APP_STRINGS.home.itemDeleted(item.name), () => setItems(prev => restoreItemAt(prev, removed, index)));
  }, [items, setItems, undo]);

  /** Limpar lista: age na hora e oferece Desfazer, sem alerta de confirmação. */
  const clearList = useCallback(() => {
    if (items.length === 0) return;
    const cleared = items;
    setItems([]);
    haptics.medium();
    undo.showUndo(APP_STRINGS.home.listCleared, () => setItems(prev => restoreClearedList(prev, cleared)));
  }, [items, setItems, undo]);

  const openDetails = useCallback((item: Item) => setDetailsId(item.id), []);
  const closeDetails = useCallback(() => setDetailsId(null), []);

  /** Confirma o painel de detalhes. Mudar a categoria ensina o histórico e oferece Desfazer. */
  const saveDetails = useCallback((item: Item, changes: ItemDetailsChanges) => {
    const original = { name: item.name, unidade: item.unidade, grupo: item.grupo };
    setItems(items.map(i => (i.id === item.id ? { ...i, ...changes } : i)));
    setDetailsId(null);
    if (changes.grupo !== item.grupo) {
      recordGroup(changes.name, changes.grupo);
      undo.showUndo(APP_STRINGS.home.itemMoved(changes.name, changes.grupo), () => {
        setItems(prev => revertItemFields(prev, item.id, original));
        recordGroup(changes.name, item.grupo);
      });
    }
  }, [items, setItems, recordGroup, undo]);

  /** Substitui a lista atual pelos itens de uma listagem rápida, removendo nomes repetidos. */
  const handleLoadQuickListItems = useCallback((quickListItems: Item[]) => {
    const uniqueItems = quickListItems.filter((val, index, self) =>
      index === self.findIndex(t => t.name.toLowerCase() === val.name.toLowerCase())
    );
    setItems(uniqueItems);
    setCollapsed(new Set());
  }, [setItems]);

  return {
    sections,
    toggleGroup,
    expandGroup,
    increment,
    decrement,
    setQuantity,
    deleteItem,
    clearList,
    detailsItem,
    openDetails,
    closeDetails,
    saveDetails,
    handleLoadQuickListItems,
  };
};
