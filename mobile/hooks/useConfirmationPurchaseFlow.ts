import { useState, useCallback } from 'react';
import { Alert, LayoutAnimation } from 'react-native';
import { storageService } from '../services/storageService';
import { Item, SummaryData, QuickList } from '../constants/constants';
import { APP_STRINGS } from '../constants/strings';
import { useAuthAndDataLoading } from './useAuthAndDataLoading';
import { ExpoRouter } from './useConfirmationLogic';
import { handleError } from '../constants/errorHandler';

export const useConfirmationPurchaseFlow = (
  shoppingList: Item[],
  tempItems: Item[],
  originalList: Item[],
  router: ExpoRouter,
  setLoading: (val: boolean | string) => void
) => {
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [isSaveModalVisible, setIsSaveModalVisible] = useState(false);
  const [saveName, setSaveName] = useState('');
  const { setQuickLists, setItems } = useAuthAndDataLoading();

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
        Alert.alert(APP_STRINGS.confirmation.alerts.saveItemsTitle, APP_STRINGS.confirmation.alerts.saveItemsMsg, [
          { text: APP_STRINGS.confirmation.buttons.no, onPress: () => setShowSummaryModal(true) },
          { text: APP_STRINGS.confirmation.buttons.yesSave, onPress: () => setIsSaveModalVisible(true) }
        ]);
      } else {
        setShowSummaryModal(true);
      }
    };

    if (confirmed.length === 0) {
      Alert.alert(APP_STRINGS.confirmation.alerts.noItemsTitle, APP_STRINGS.confirmation.alerts.noItemsMsg, [
        { text: APP_STRINGS.confirmation.buttons.cancel, style: 'cancel' },
        { text: APP_STRINGS.confirmation.buttons.confirm, onPress: onConfirmFinish },
      ]);
      return;
    }

    Alert.alert(APP_STRINGS.confirmation.alerts.finishTitle, APP_STRINGS.confirmation.alerts.finishMsg, [
      { text: APP_STRINGS.confirmation.buttons.cancel, style: 'cancel' },
      { text: APP_STRINGS.confirmation.alerts.finishTitle, onPress: onConfirmFinish },
    ]);
  };

  const handleSavePurchase = async () => {
    if (!saveName.trim()) return Alert.alert(APP_STRINGS.confirmation.alerts.errorSaveTitle, APP_STRINGS.confirmation.alerts.errorEmptyName);
    try {
      const user = await storageService.getCurrentUser();
      let savedLists: { name: string; items: Item[]; }[] = await storageService.getSavedPurchases(user);
      if (savedLists.some((p) => p.name.toLowerCase() === saveName.trim().toLowerCase())) return Alert.alert(APP_STRINGS.confirmation.alerts.errorSaveTitle, APP_STRINGS.confirmation.alerts.errorNameExists);
      if (savedLists.length >= 5) {
        Alert.alert(APP_STRINGS.confirmation.alerts.limitReached, APP_STRINGS.confirmation.alerts.limitSavedPurchases);
        setIsSaveModalVisible(false);
        setShowSummaryModal(true);
        return;
      }
      const itemsToSave = [...shoppingList, ...tempItems].filter(item => item.status === 'confirmed').map((i): Item => ({ ...i, status: 'pending', isConfirmed: false, isConfirming: false }));
      savedLists.push({ name: saveName.trim(), items: itemsToSave });
      await storageService.savePurchases(user, savedLists);
      setIsSaveModalVisible(false);
      setShowSummaryModal(true);
    } catch (error) {
      handleError(error, 'handleSavePurchase', APP_STRINGS.confirmation.alerts.errorSavePurchase);
    }
  };

  const handleSaveQuickList = async (): Promise<boolean> => {
    if (!summaryData || summaryData.notPurchasedItems.length === 0) return false;
    return new Promise((resolve) => {
      Alert.alert(APP_STRINGS.confirmation.alerts.quickListTitle, APP_STRINGS.confirmation.alerts.quickListMsg, [
        { text: APP_STRINGS.confirmation.buttons.no, onPress: () => resolve(false), style: 'cancel' },
        { text: APP_STRINGS.confirmation.buttons.yesGenerate, onPress: async () => {
          try {
            const user = await storageService.getCurrentUser();
            let quickLists = await storageService.getQuickLists(user);
            if (quickLists.length >= 3) {
              Alert.alert(APP_STRINGS.confirmation.alerts.limitReached, APP_STRINGS.confirmation.alerts.limitQuickLists);
              return resolve(false);
            }
            const newList: QuickList = { id: Date.now().toString(), date: new Date().toLocaleDateString('pt-BR'), timestamp: Date.now(), items: summaryData.notPurchasedItems.map((i): Item => ({ ...i, status: 'pending', isConfirmed: false, isTemp: false })) };
            quickLists = [newList, ...quickLists];
            await storageService.saveQuickLists(user, quickLists);
            setQuickLists(quickLists);
            Alert.alert(APP_STRINGS.errors.title, APP_STRINGS.confirmation.alerts.quickListSuccess);
            resolve(true);
          } catch (error) {
            handleError(error, 'handleSaveQuickList', APP_STRINGS.confirmation.alerts.quickListError);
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
      Alert.alert(APP_STRINGS.confirmation.alerts.cancelTitle, APP_STRINGS.confirmation.alerts.cancelMsg, [
        { text: APP_STRINGS.confirmation.buttons.cancel, style: 'cancel' },
        { text: APP_STRINGS.confirmation.buttons.confirm, style: 'destructive', onPress: () => router.back() }
      ]);
    } else {
      router.back();
    }
  };

  const handleRestart = useCallback(async (): Promise<void> => {
    console.log("[DEBUG] Botão Reiniciar clicado no Hook");
    try {
      // 1. Ativa o estado de carregamento com a mensagem personalizada 'Reiniciando'
      setLoading(APP_STRINGS.confirmation.restarting);
      
      // Fecha o modal de resumo imediatamente
      setShowSummaryModal(false);

      // 2. Transição suave para esvaziar a lista visualmente
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setItems([]);

      // 3. Aguarda o tempo do carregamento (semelhante ao load inicial de 800ms)
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 3. Persistência assíncrona
      const user = await storageService.getCurrentUser();
      await storageService.saveActiveList(user, []);
      
      console.log("[DEBUG] Storage limpo com sucesso");
      
      // 4. Navegação para a Home
      router.replace('/');
    } catch (error) {
      handleError(error, 'handleRestart', APP_STRINGS.errors.persistence);
      setLoading(false);
      setShowSummaryModal(false);
      router.replace('/');
    }
  }, [router, setItems, setShowSummaryModal, setLoading]);

  return {
    showSummaryModal, setShowSummaryModal,
    summaryData, setSummaryData,
    isSaveModalVisible, setIsSaveModalVisible,
    saveName, setSaveName,
    handleFinishShopping, handleSavePurchase, handleSaveQuickList, handleCancelShopping,
    handleRestart
  };
};