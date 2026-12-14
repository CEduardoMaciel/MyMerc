import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import type { Item } from '../constants/constants';
import { APP_STRINGS } from '../constants/strings';
import { haptics } from '../services/haptics';
import { storageService, type SavedPurchase } from '../services/storageService';
import type { useUndo } from './useUndo';
import { LOCAL_USER } from '../app/utils';

export const MAX_SAVED_LISTS = 5;

interface UseSavedListsProps {
  items: Item[];
  setItems: (items: Item[]) => void;
  savedPurchases: SavedPurchase[];
  setSavedPurchases: (lists: SavedPurchase[]) => void;
  undo: Pick<ReturnType<typeof useUndo>, 'show' | 'showUndo'>;
}

/**
 * Listas salvas (RF05). Carregar, substituir e excluir agem na hora e oferecem Desfazer.
 * O alerta do sistema fica só para limites e erros.
 */
export const useSavedLists = ({ items, setItems, savedPurchases, setSavedPurchases, undo }: UseSavedListsProps) => {
  /** Lista salva aberta na prévia (tocada num banner da tela inicial). */
  const [previewList, setPreviewList] = useState<SavedPurchase | null>(null);
  const [isSaveVisible, setIsSaveVisible] = useState(false);
  const [saveName, setSaveName] = useState('');
  const user = LOCAL_USER;

  /** Grava e atualiza a tela. Retorna false (e avisa) se não conseguiu gravar. */
  const persist = useCallback(async (lists: SavedPurchase[]) => {
    try {
      await storageService.savePurchases(user, lists);
      setSavedPurchases(lists);
      return true;
    } catch (error) {
      console.error('Erro ao salvar listas:', error);
      Alert.alert(APP_STRINGS.errors.title, APP_STRINGS.errors.persistence);
      return false;
    }
  }, [user, setSavedPurchases]);

  const openSave = useCallback(() => { setSaveName(''); setIsSaveVisible(true); }, []);

  const handleSaveCurrentList = useCallback(async () => {
    const name = saveName.trim();
    if (items.length === 0 || !name) return;

    const previous = savedPurchases;
    const existingIndex = previous.findIndex(p => p.name.toLowerCase() === name.toLowerCase());

    if (existingIndex === -1 && previous.length >= MAX_SAVED_LISTS) {
      Alert.alert(APP_STRINGS.savedLists.limitTitle, APP_STRINGS.savedLists.limitMsg(MAX_SAVED_LISTS));
      return;
    }

    const next = existingIndex === -1
      ? [...previous, { name, items }]
      : previous.map((p, i) => (i === existingIndex ? { name, items } : p));
    if (!(await persist(next))) return;

    setIsSaveVisible(false);
    setSaveName('');
    if (existingIndex === -1) {
      undo.show(APP_STRINGS.savedLists.saved(name));
    } else {
      // Já existia uma lista com esse nome: substitui na hora e oferece Desfazer, em vez de perguntar.
      undo.showUndo(APP_STRINGS.savedLists.replaced(name), () => { persist(previous); });
    }
  }, [saveName, items, savedPurchases, persist, undo]);

  /** Usa uma lista salva no lugar da lista atual. */
  const handleLoadSavedList = useCallback((list: SavedPurchase) => {
    const snapshot = items;
    setItems(list.items);
    setPreviewList(null);
    if (snapshot.length > 0) {
      undo.showUndo(APP_STRINGS.savedLists.loaded(list.name), () => setItems(snapshot));
    } else {
      undo.show(APP_STRINGS.savedLists.loaded(list.name));
    }
  }, [items, setItems, undo]);

  const handleDeleteSavedList = useCallback(async (list: SavedPurchase) => {
    const previous = savedPurchases;
    if (!(await persist(previous.filter(p => p.name !== list.name)))) return;
    setPreviewList(null);
    haptics.medium();
    undo.showUndo(APP_STRINGS.savedLists.deleted(list.name), () => { persist(previous); });
  }, [savedPurchases, persist, undo]);

  return {
    previewList,
    openPreview: setPreviewList,
    closePreview: () => setPreviewList(null),
    isSaveVisible,
    setIsSaveVisible,
    openSave,
    saveName,
    setSaveName,
    handleSaveCurrentList,
    handleLoadSavedList,
    handleDeleteSavedList,
  };
};
