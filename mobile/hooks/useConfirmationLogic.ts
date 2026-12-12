import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { storageService } from '../services/storageService';
import { normalizeString } from '../app/utils';
import { useConfirmationItemActions } from './useConfirmationItemActions';
import { useConfirmationTempItems } from './useConfirmationTempItems';
import { useConfirmationPurchaseFlow } from './useConfirmationPurchaseFlow';
import { Item, SummaryData, ConfirmationListRow } from '../constants/constants';

// Define a type for the Expo Router instance
export type ExpoRouter = ReturnType<typeof useRouter>;

interface UseConfirmationLogicProps {
  sortBy: 'none' | 'alphabetical';
  router: ExpoRouter; // Expo router instance
}

interface UseConfirmationLogicResult {
  shoppingList: Item[];
  setShoppingList: React.Dispatch<React.SetStateAction<Item[]>>;
  loading: boolean | string;
  editingItem: Item | null;
  setEditingItem: React.Dispatch<React.SetStateAction<Item | null>>;
  newQuantity: string;
  setNewQuantity: React.Dispatch<React.SetStateAction<string>>;
  modalVisible: boolean;
  setModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
  showSummaryModal: boolean;
  setShowSummaryModal: React.Dispatch<React.SetStateAction<boolean>>;
  showNotPurchasedModal: boolean;
  setShowNotPurchasedModal: React.Dispatch<React.SetStateAction<boolean>>;
  summaryData: SummaryData | null;
  setSummaryData: React.Dispatch<React.SetStateAction<SummaryData | null>>;
  tempInput: string;
  setTempInput: React.Dispatch<React.SetStateAction<string>>;
  tempQuantidade: string;
  setTempQuantidade: React.Dispatch<React.SetStateAction<string>>;
  showTempSuggestions: boolean;
  setShowTempSuggestions: React.Dispatch<React.SetStateAction<boolean>>;
  isTempAddModalVisible: boolean;
  setIsTempAddModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
  isSaveModalVisible: boolean;
  setIsSaveModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
  saveName: string;
  setSaveName: React.Dispatch<React.SetStateAction<string>>;
  sortedNotPurchasedItems: Item[];
  displayList: ConfirmationListRow[];
  expandedGroups: Record<string, boolean>;
  toggleGroup: (grupo: string) => void;
  toggleAllGroups: (expand: boolean) => void;
  tempItems: Item[];
  isTempGroupModalVisible: boolean;
  setTempGroupModalVisible: React.Dispatch<React.SetStateAction<boolean>>;
  pendingTempItemName: string;
  setPendingTempItemName: React.Dispatch<React.SetStateAction<string>>;
  pendingTempItemQuantity: string;
  filteredTempSuggestions: { item: string; grupo: string }[];
  handleConfirmItem: (id: string) => void;
  handleCancelConfirm: (id: string) => void;
  handleMoveToNotPurchased: (item: Item) => void;
  handleMoveBack: (item: Item) => void;
  openEditModal: (item: Item) => void;
  saveEdit: () => void;
  setQuantityOf: (id: string, quantidade: number) => void;
  handleSavePurchase: () => Promise<void>;
  handleFinishShopping: () => void;
  handleAddNewTempItem: () => void;
  finalizeAddNewTempItem: (grupo: Item['grupo']) => void;
  setPendingTempItemQuantity: React.Dispatch<React.SetStateAction<string>>;
  handleDeleteTempItem: (id: string) => void;
  handleCancelShopping: () => void;
  handleSaveQuickList: () => Promise<boolean>;
  handleResetAndGoHome: () => Promise<void>;
  normalizeString: (str: string) => string;
}

export const useConfirmationLogic = ({ sortBy, router }: UseConfirmationLogicProps): UseConfirmationLogicResult => {
  const [shoppingList, setShoppingList] = useState<Item[]>([]);
  const [loading, setLoading] = useState<boolean | string>(true);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [newQuantity, setNewQuantity] = useState('');
  const [tempItems, setTempItems] = useState<Item[]>([]);
  const [originalList, setOriginalList] = useState<Item[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [modalVisible, setModalVisible] = useState(false);
  const [showNotPurchasedModal, setShowNotPurchasedModal] = useState(false);

  useEffect(() => {
    const loadItems = async () => {
      const user = await storageService.getCurrentUser();
      const stored = await storageService.getActiveList(user);

      if (stored) {
        const items: Item[] = stored;
        const parsedItems: Item[] = items.map((item: Item) => ({
          ...item,
          status: item.status || 'pending',
          isConfirmed: item.status === 'confirmed'
        }));
        setShoppingList(parsedItems);
        setOriginalList(parsedItems);
        setExpandedGroups({}); // Reseta expansão ao carregar
      }

      setTimeout(() => {
        setLoading(false);
      }, 800);
    };
    loadItems();
  }, []);

  const { 
    tempInput, setTempInput, tempQuantidade, setTempQuantidade,
    showTempSuggestions, setShowTempSuggestions, isTempAddModalVisible, setIsTempAddModalVisible,
    isTempGroupModalVisible, setTempGroupModalVisible, pendingTempItemName, setPendingTempItemName,
    pendingTempItemQuantity, setPendingTempItemQuantity, filteredTempSuggestions,
    handleAddNewTempItem, finalizeAddNewTempItem, handleDeleteTempItem
  } = useConfirmationTempItems(shoppingList, tempItems, setShoppingList, setTempItems); 

  const { 
    handleConfirmItem, handleCancelConfirm, handleMoveToNotPurchased, handleMoveBack, openEditModal, saveEdit, setQuantityOf
  } = useConfirmationItemActions(setShoppingList, setTempItems, setEditingItem, setNewQuantity, setModalVisible, newQuantity, editingItem);

  const {
    showSummaryModal, setShowSummaryModal, summaryData, setSummaryData,
    isSaveModalVisible, setIsSaveModalVisible, saveName, setSaveName,
    handleFinishShopping, handleSavePurchase, handleSaveQuickList, handleCancelShopping,
    handleRestart: handleResetAndGoHome
  } = useConfirmationPurchaseFlow(shoppingList, tempItems, originalList, router, setLoading);

  const sortedNotPurchasedItems = useMemo(() => {
    const allItems = [...shoppingList, ...tempItems];
    const list = allItems.filter(item => item.status === 'not_purchased');
    return [...list].sort((a, b) => {
      const groupCompare = a.grupo.localeCompare(b.grupo);
      if (groupCompare !== 0) return groupCompare;
      if (sortBy === 'alphabetical') return a.name.localeCompare(b.name);
      return 0;
    });
  }, [shoppingList, tempItems, sortBy]);

  const displayList = useMemo(() => {
    const allItems = [...shoppingList, ...tempItems];
    const list = allItems.filter(item => item.status === 'pending' || item.status === 'confirmed');
    const sorted = [...list].sort((a, b) => {
      const groupCompare = a.grupo.localeCompare(b.grupo);
      if (groupCompare !== 0) return groupCompare;
      if (sortBy === 'alphabetical') return a.name.localeCompare(b.name);
      return 0;
    });

    const rows: ConfirmationListRow[] = [];
    let currentGroup: string | null = null;

    sorted.forEach(item => {
      if (item.grupo !== currentGroup) {
        currentGroup = item.grupo;
        const groupItems = sorted.filter(i => i.grupo === currentGroup);
        const allConfirmed = groupItems.every(i => i.status === 'confirmed');
        const isExpanded = !!expandedGroups[currentGroup];

        rows.push({
          type: 'header',
          id: `header-${currentGroup}`,
          grupo: currentGroup as Item['grupo'],
          count: groupItems.length,
          allConfirmed,
          isExpanded
        });
      }

      if (expandedGroups[currentGroup]) {
        rows.push({
          type: 'item',
          id: item.id,
          item
        });
      }
    });

    return rows;
  }, [shoppingList, tempItems, sortBy, expandedGroups]);

  const toggleGroup = (grupo: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [grupo]: !prev[grupo]
    }));
  };

  const toggleAllGroups = (expand: boolean) => {
    const allActive = [...shoppingList, ...tempItems].filter(i => i.status === 'pending' || i.status === 'confirmed');
    const groups = Array.from(new Set(allActive.map(i => i.grupo)));
    const newState: Record<string, boolean> = {};
    groups.forEach(g => { newState[g] = expand; });
    setExpandedGroups(newState);
  };

  return {
    shoppingList,
    setShoppingList,
    loading,
    editingItem,
    setEditingItem,
    newQuantity,
    setNewQuantity,
    modalVisible,
    setModalVisible,
    showSummaryModal,
    setShowSummaryModal,
    showNotPurchasedModal,
    setShowNotPurchasedModal,
    summaryData,
    setSummaryData,
    isSaveModalVisible,
    setIsSaveModalVisible,
    tempInput,
    setTempInput,
    tempQuantidade,
    setTempQuantidade,
    showTempSuggestions,
    setShowTempSuggestions,
    isTempAddModalVisible,
    setIsTempAddModalVisible,
    isTempGroupModalVisible,
    setTempGroupModalVisible,
    saveName,
    setSaveName,
    sortedNotPurchasedItems,
    displayList,
    expandedGroups,
    toggleGroup,
    toggleAllGroups,
    handleConfirmItem,
    handleCancelConfirm,
    handleMoveToNotPurchased,
    tempItems,
    pendingTempItemName,
    pendingTempItemQuantity,
    setPendingTempItemQuantity,
    filteredTempSuggestions,
    handleMoveBack,
    openEditModal,
    saveEdit,
    setQuantityOf,
    handleSavePurchase,
    handleFinishShopping,
    handleAddNewTempItem,
    finalizeAddNewTempItem,
    setPendingTempItemName,
    handleDeleteTempItem,
    handleCancelShopping,
    handleSaveQuickList,
    handleResetAndGoHome,
    normalizeString,
  };
};