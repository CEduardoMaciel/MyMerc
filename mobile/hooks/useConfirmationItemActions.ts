import { LayoutAnimation } from 'react-native';
import { Item } from '../constants/constants';
import { formatDecimal } from '../app/utils';
import { toQuantityNumber } from '../utils/normalizeItem';

export const useConfirmationItemActions = (
  setShoppingList: React.Dispatch<React.SetStateAction<Item[]>>,
  setTempItems: React.Dispatch<React.SetStateAction<Item[]>>,
  setEditingItem: (item: Item | null) => void,
  setNewQuantity: (q: string) => void,
  setModalVisible: (v: boolean) => void,
  newQuantity: string,
  editingItem: Item | null
) => {
  const handleConfirmItem = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShoppingList(prev => prev.map(i => i.id === id ? { ...i, isConfirming: true } : i));
    setTempItems(prev => prev.map(i => i.id === id ? { ...i, isConfirming: true } : i));

    setTimeout(() => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
      const confirm = (list: Item[]) => list.map((i): Item => 
        i.id === id ? { ...i, status: 'confirmed' as const, isConfirmed: true, isConfirming: false } : i
      );
      setShoppingList(confirm);
      setTempItems(confirm);
    }, 600);
  };

  const handleCancelConfirm = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const cancel = (list: Item[]) => list.map((i): Item => 
      i.id === id ? { ...i, status: 'pending' as const, isConfirmed: false, isConfirming: false } : i
    );
    setShoppingList(cancel);
    setTempItems(cancel);
  };

  const handleMoveToNotPurchased = (item: Item) => {
    const move = (list: Item[]) => list.map((i): Item => i.id === item.id ? { ...i, status: 'not_purchased' } : i);
    setShoppingList(prev => prev.map((i): Item => i.id === item.id ? { ...i, status: 'not_purchased' as const } : i));
    setTempItems(prev => prev.map((i): Item => i.id === item.id ? { ...i, status: 'not_purchased' as const } : i));
  };

  const handleMoveBack = (item: Item) => {
    setShoppingList(prev => prev.map((i): Item => i.id === item.id ? { ...i, status: 'pending' as const } : i));
    setTempItems(prev => prev.map((i): Item => i.id === item.id ? { ...i, status: 'pending' as const } : i));
  };

  const openEditModal = (item: Item) => {
    setEditingItem(item);
    setNewQuantity(formatDecimal(item.quantidade));
    setModalVisible(true);
  };

  /** Altera a quantidade na hora (controle do painel de detalhes). */
  const setQuantityOf = (id: string, quantidade: number) => {
    const update = (list: Item[]) => list.map(i => (i.id === id ? { ...i, quantidade } : i));
    setShoppingList(update);
    setTempItems(update);
  };

  const saveEdit = () => {
    const update = (list: Item[]) => list.map(i => i.id === editingItem?.id ? { ...i, quantidade: toQuantityNumber(newQuantity) } : i);
    setShoppingList(update);
    setTempItems(update);
    setModalVisible(false);
  };

  return { handleConfirmItem, handleCancelConfirm, handleMoveToNotPurchased, handleMoveBack, openEditModal, saveEdit, setQuantityOf };
};