import { useState, useMemo, useCallback } from 'react';
import { Alert, LayoutAnimation } from 'react-native';
import { formatDecimal } from '../app/utils';
import { Item } from '../constants/constants';
import { toQuantityNumber } from '../utils/normalizeItem';

interface UseShoppingListProps {
  items: Item[];
  setItems: React.Dispatch<React.SetStateAction<Item[]>>;
  sortBy?: 'none' | 'alphabetical';
}

export type ShoppingListRow = 
  | { type: 'header'; id: string; grupo: Item['grupo']; count: number; isExpanded: boolean }
  | { type: 'item'; id: string; item: Item };

export const useShoppingList = ({
  items,
  setItems,
  sortBy = 'none',
}: UseShoppingListProps) => {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({}); // Começa vazio = tudo colapsado

  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [editQuantity, setEditQuantity] = useState('');
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  const handleDeleteItem = (item: Item) => {
    Alert.alert(
      'Excluir Item',
      `Tem certeza que deseja excluir "${item.name}" da sua lista?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => setItems((current) => current.filter((i) => i.id !== item.id)),
        },
      ]
    );
  };

  const openEditModal = (item: Item) => {
    setEditingItem(item);
    setEditQuantity(formatDecimal(item.quantidade));
    setIsEditModalVisible(true);
  };

  const handleSaveEdit = () => {
    if (!editingItem) return;
    setItems(prev => prev.map(i => i.id === editingItem.id ? { ...i, quantidade: toQuantityNumber(editQuantity) } : i));
    setIsEditModalVisible(false);
    setEditingItem(null);
  };

  const handleDeleteAll = () => {
    if (items.length === 0) return;
    Alert.alert(
      'Limpar Lista',
      'Tem certeza que deseja excluir todos os itens da sua lista?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir Tudo', style: 'destructive', onPress: () => setItems([]) },
      ]
    );
  };

  /** Substitui a lista atual pelos itens de uma listagem rápida, removendo nomes repetidos. */
  const handleLoadQuickListItems = (quickListItems: Item[]) => {
    const uniqueItems = quickListItems.filter((val, index, self) =>
      index === self.findIndex((t) => t.name.toLowerCase() === val.name.toLowerCase())
    );
    setItems(uniqueItems);
  };

  const toggleGroup = (grupo: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedGroups(prev => ({
      ...prev,
      [grupo]: !prev[grupo]
    }));
  };

  /** Abre o grupo, para que um item recém-adicionado fique visível. */
  const expandGroup = useCallback((grupo: string) => {
    setExpandedGroups(prev => (prev[grupo] ? prev : { ...prev, [grupo]: true }));
  }, []);

  const toggleAllGroups = (expand: boolean) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const groups = Array.from(new Set(items.map(i => i.grupo)));
    const newState: Record<string, boolean> = {};
    groups.forEach(g => { newState[g] = expand; });
    setExpandedGroups(newState);
  };

  const displayList = useMemo(() => {
    const sorted = [...items].sort((a, b) => {
      const groupCompare = a.grupo.localeCompare(b.grupo);
      if (groupCompare !== 0) return groupCompare;
      if (sortBy === 'alphabetical') return a.name.localeCompare(b.name);
      return 0;
    });

    const rows: ShoppingListRow[] = [];
    let currentGroup: string | null = null;

    sorted.forEach(item => {
      if (item.grupo !== currentGroup) {
        currentGroup = item.grupo;
        const groupItems = sorted.filter(i => i.grupo === (currentGroup as string));
        const isExpanded = !!expandedGroups[currentGroup as string];

        rows.push({
          type: 'header',
          id: `header-${currentGroup}`,
          grupo: currentGroup as Item['grupo'],
          count: groupItems.length,
          isExpanded: isExpanded
        });
      }

      if (currentGroup && !!expandedGroups[currentGroup]) {
        rows.push({
          type: 'item',
          id: item.id,
          item
        });
      }
    });

    return rows;
  }, [items, expandedGroups]);

  return {
    editingItem,
    setEditingItem,
    editQuantity,
    setEditQuantity,
    isEditModalVisible,
    setIsEditModalVisible,
    displayList,
    expandedGroups,
    setExpandedGroups,
    toggleGroup,
    expandGroup,
    toggleAllGroups,
    totalItems: items.length,
    handleDeleteItem,
    openEditModal,
    handleSaveEdit,
    handleDeleteAll,
    handleLoadQuickListItems,
  };
};
