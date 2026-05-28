import { useState } from 'react';
import { Alert } from 'react-native';
import { storageService } from '../services/storageService';
import { Item, SummaryData } from '../constants/constants';
import { useAuthAndDataLoading } from './useAuthAndDataLoading';

export const useConfirmationPurchaseFlow = (
  shoppingList: Item[],
  tempItems: Item[],
  originalList: Item[],
  router: any
) => {
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [isSaveModalVisible, setIsSaveModalVisible] = useState(false);
  const [saveName, setSaveName] = useState('');
  const { setQuickLists } = useAuthAndDataLoading();

  const handleFinishShopping = () => {
    const allItems = [...shoppingList, ...tempItems];
    const confirmed = allItems.filter(item => item.status === 'confirmed');
    const notPurchased = allItems.filter(item => item.status === 'not_purchased');
    const pending = allItems.filter(item => item.status === 'pending');

    const onConfirmFinish = () => {
      setSummaryData({
        totalItems: allItems.length,
        confirmedItems: confirmed.length,
        notPurchasedItemsCount: notPurchased.length,
        remainingItems: pending.length,
        notPurchasedItems: notPurchased,
        allItemsList: allItems,
        confirmedItemsList: confirmed,
        remainingItemsList: pending,
      });

      if (confirmed.length > 0) {
        Alert.alert('Salvar Itens?', 'Deseja salvar apenas os itens comprados?', [
          { text: 'Não', onPress: () => setShowSummaryModal(true) },
          { text: 'Sim, Salvar', onPress: () => setIsSaveModalVisible(true) }
        ]);
      } else {
        setShowSummaryModal(true);
      }
    };

    if (confirmed.length === 0) {
      Alert.alert('Atenção', 'Nenhum item marcado como comprado. Finalizar?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sim', onPress: onConfirmFinish },
      ]);
      return;
    }

    Alert.alert('Finalizar', 'Deseja realmente finalizar?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Finalizar', onPress: onConfirmFinish },
    ]);
  };

  const handleSavePurchase = async () => {
    if (!saveName.trim()) return Alert.alert('Erro', 'Dê um nome para esta compra');
    try {
      const user = await storageService.getCurrentUser();
      let savedLists = await storageService.getSavedPurchases(user);
      if (savedLists.some((p: any) => p.name.toLowerCase() === saveName.trim().toLowerCase())) return Alert.alert('Erro', 'Nome já existe');
      if (savedLists.length >= 5) {
        Alert.alert('Limite atingido', 'Máximo de 5 compras salvas.');
        setIsSaveModalVisible(false);
        setShowSummaryModal(true);
        return;
      }
      const itemsToSave = [...shoppingList, ...tempItems].filter(item => item.status === 'confirmed').map((i): Item => ({ ...i, status: 'pending', isConfirmed: false, isConfirming: false }));
      savedLists.push({ name: saveName.trim(), items: itemsToSave });
      await storageService.savePurchases(user, savedLists);
      setIsSaveModalVisible(false);
      setShowSummaryModal(true);
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar');
    }
  };

  const handleSaveQuickList = async (): Promise<boolean> => {
    if (!summaryData || summaryData.notPurchasedItems.length === 0) return false;
    return new Promise((resolve) => {
      Alert.alert('Gerar Listagem Rápida', 'Deseja criar uma listagem rápida com os itens que não foram encontrados?', [
        { text: 'Não', onPress: () => resolve(false), style: 'cancel' },
        { text: 'Sim, Gerar', onPress: async () => {
          try {
            const user = await storageService.getCurrentUser();
            let quickLists = await storageService.getQuickLists(user);
            if (quickLists.length >= 3) {
              Alert.alert('Limite atingido', 'Máximo de 3 listagens rápidas.');
              return resolve(false);
            }
            const newList: any = { id: Date.now().toString(), date: new Date().toLocaleDateString('pt-BR'), timestamp: Date.now(), items: summaryData.notPurchasedItems.map((i): Item => ({ ...i, status: 'pending', isConfirmed: false, isTemp: false })) };
            quickLists = [newList, ...quickLists];
            await storageService.saveQuickLists(user, quickLists);
            setQuickLists(quickLists);
            Alert.alert('Sucesso', 'Listagem rápida gerada!');
            resolve(true);
          } catch {
            Alert.alert('Erro', 'Falha ao gerar listagem');
            resolve(false);
          }
        }}
      ]);
    });
  };

  const handleCancelShopping = () => {
    const hasChanges = shoppingList.some(item => {
      const orig = originalList.find(o => o.id === item.id);
      return orig && (orig.status !== item.status || orig.quantidade !== item.quantidade);
    }) || tempItems.length > 0;

    if (hasChanges) {
      Alert.alert('Cancelar Operação', 'Alterações serão perdidas. Deseja continuar?', [
        { text: 'Voltar', style: 'cancel' },
        { text: 'Confirmar e Sair', style: 'destructive', onPress: () => router.back() }
      ]);
    } else {
      router.back();
    }
  };

  return {
    showSummaryModal, setShowSummaryModal,
    summaryData, setSummaryData,
    isSaveModalVisible, setIsSaveModalVisible,
    saveName, setSaveName,
    handleFinishShopping, handleSavePurchase, handleSaveQuickList, handleCancelShopping
  };
};