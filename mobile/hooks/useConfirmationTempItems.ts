import { useState, useMemo } from 'react';
import { Alert } from 'react-native';
import { Item } from '../constants/constants';
import { sugestoes } from '../sugestoes';
import { normalizeString } from '../app/utils';
import { toQuantityNumber } from '../utils/normalizeItem';

export const useConfirmationTempItems = (
  shoppingList: Item[],
  tempItems: Item[],
  setShoppingList: React.Dispatch<React.SetStateAction<Item[]>>,
  setTempItems: React.Dispatch<React.SetStateAction<Item[]>>
) => {
  const [tempInput, setTempInput] = useState('');
  const [tempQuantidade, setTempQuantidade] = useState('');
  const [showTempSuggestions, setShowTempSuggestions] = useState(false);
  const [isTempAddModalVisible, setIsTempAddModalVisible] = useState(false);
  const [isTempGroupModalVisible, setTempGroupModalVisible] = useState(false);
  const [pendingTempItemName, setPendingTempItemName] = useState('');
  const [pendingTempItemQuantity, setPendingTempItemQuantity] = useState('');

  const filteredTempSuggestions = useMemo(() => {
    if (!tempInput.trim()) return [];
    const query = normalizeString(tempInput.trim().toLowerCase());
    const allSuggestions = Object.entries(sugestoes).flatMap(([grupo, itens]) => itens.map((item) => ({ item, grupo } as const)));
    const matches = allSuggestions.filter(({ item }) => normalizeString(item.toLowerCase()).includes(query));
    
    const uniqueMatches: { item: string; grupo: string }[] = [];
    const seen = new Set<string>();
    for (const m of matches) {
      if (!seen.has(m.item)) {
        uniqueMatches.push(m);
        seen.add(m.item);
      }
      if (uniqueMatches.length >= 6) break;
    }
    return uniqueMatches;
  }, [tempInput]);

  const handleAddNewTempItem = () => {
    if (!tempInput.trim() || !tempQuantidade.trim()) {
      Alert.alert('Atenção', 'Preencha o nome e a quantidade do produto.');
      return;
    }
    const inputValue = tempInput.trim();
    const lowerInput = inputValue.toLowerCase();
    const existingItem = [...shoppingList, ...tempItems].find(i => i.name.toLowerCase() === lowerInput);

    const startProcess = (isUpdate: boolean) => {
      const matchedGroup = Object.entries(sugestoes).find(([, itens]) => itens.some(s => normalizeString(s.toLowerCase()) === normalizeString(lowerInput)));

      if (matchedGroup) {
        const grupo = matchedGroup[0] as Item['grupo'];
        if (isUpdate) {
          const update = (list: Item[]): Item[] => list.map((i): Item => i.name.toLowerCase() === lowerInput ? { ...i, quantidade: toQuantityNumber(tempQuantidade), grupo, status: 'pending', isConfirmed: false, isConfirming: false } : i);
          setShoppingList(update);
          setTempItems(update);
        } else {
          const newItem: Item = { id: `${Date.now()}-${Math.random()}`, name: inputValue, quantidade: toQuantityNumber(tempQuantidade), unidade: 'un', grupo, status: 'pending', isTemp: true };
          setTempItems((current) => [newItem, ...current]);
        }
        setTempInput('');
        setTempQuantidade('');
        setIsTempAddModalVisible(false);
      } else {
        setPendingTempItemName(inputValue);
        setPendingTempItemQuantity(tempQuantidade);
        setTempGroupModalVisible(true);
      }
    };

    if (existingItem) {
      Alert.alert('Item já existe', `O produto "${existingItem.name}" já está na sua listagem.`, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Substituir', style: 'destructive', onPress: () => startProcess(true) }
      ]);
    } else {
      startProcess(false);
    }
  };

  const finalizeAddNewTempItem = (grupo: Item['grupo']) => {
    const lowerName = pendingTempItemName.toLowerCase();
    const existingItem = [...shoppingList, ...tempItems].find(i => i.name.toLowerCase() === lowerName);

    if (existingItem) {
      const update = (list: Item[]): Item[] => list.map((i): Item => i.name.toLowerCase() === lowerName ? { ...i, quantidade: toQuantityNumber(pendingTempItemQuantity), grupo, status: 'pending', isConfirmed: false, isConfirming: false } : i);
      setShoppingList(update);
      setTempItems(update);
    } else {
      const newItem: Item = { id: `${Date.now()}-${Math.random()}`, name: pendingTempItemName, quantidade: toQuantityNumber(pendingTempItemQuantity), unidade: 'un', grupo, status: 'pending', isTemp: true };
      setTempItems((current) => [newItem, ...current]);
    }
    setTempInput('');
    setTempQuantidade('');
    setPendingTempItemName('');
    setPendingTempItemQuantity('');
    setTempGroupModalVisible(false);
    setIsTempAddModalVisible(false);
  };

  return {
    tempItems, setTempItems, tempInput, setTempInput, tempQuantidade, setTempQuantidade,
    showTempSuggestions, setShowTempSuggestions, isTempAddModalVisible, setIsTempAddModalVisible,
    isTempGroupModalVisible, setTempGroupModalVisible, pendingTempItemName, setPendingTempItemName,
    pendingTempItemQuantity, setPendingTempItemQuantity, filteredTempSuggestions,
    handleAddNewTempItem, finalizeAddNewTempItem,
    handleDeleteTempItem: (id: string) => setTempItems(prev => prev.filter(item => item.id !== id))
  };
};