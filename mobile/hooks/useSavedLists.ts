import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import type { Item } from '../constants/constants';
import { APP_STRINGS } from '../constants/strings';
import { haptics } from '../services/haptics';
import { storageService, type SavedPurchase } from '../services/storageService';
import type { useUndo } from './useUndo';
import { LOCAL_USER } from '../app/utils';
import { notificationService } from '../services/notifications';
import { describeReminder, type Reminder } from '../utils/reminders';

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
  const [saveReminder, setSaveReminder] = useState<Reminder | null>(null);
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

  const openSave = useCallback(() => { setSaveName(''); setSaveReminder(null); setIsSaveVisible(true); }, []);

  /** Antes de gravar um lembrete: pede a permissão. Sem ela o lembrete fica guardado e avisa-se a pessoa. */
  const allowReminder = useCallback(async (reminder: Reminder | null) => {
    if (reminder && !(await notificationService.requestPermission())) {
      Alert.alert(APP_STRINGS.errors.title, APP_STRINGS.notifications.denied);
    }
  }, []);

  /** Muda o lembrete de uma lista já salva (prévia da lista), com Desfazer. */
  const setListReminder = useCallback(async (list: SavedPurchase, reminder: Reminder | null) => {
    const previous = savedPurchases;
    await allowReminder(reminder);
    const updated = { ...list, reminder };
    if (!(await persist(previous.map(p => (p.name === list.name ? updated : p))))) return;
    // A prévia aberta passa a mostrar a lista com o lembrete novo.
    setPreviewList(open => (open && previous.includes(open) && open.name === list.name ? updated : open));
    undo.showUndo(reminder ? APP_STRINGS.notifications.created(describeReminder(reminder)) : APP_STRINGS.notifications.removed, () => {
      persist(previous);
      setPreviewList(open => (open === updated ? list : open));
    });
  }, [savedPurchases, persist, allowReminder, undo]);

  const handleSaveCurrentList = useCallback(async () => {
    const name = saveName.trim();
    if (items.length === 0 || !name) return;

    const previous = savedPurchases;
    const existingIndex = previous.findIndex(p => p.name.toLowerCase() === name.toLowerCase());

    if (existingIndex === -1 && previous.length >= MAX_SAVED_LISTS) {
      Alert.alert(APP_STRINGS.savedLists.limitTitle, APP_STRINGS.savedLists.limitMsg(MAX_SAVED_LISTS));
      return;
    }

    const reminder = saveReminder;
    const next = existingIndex === -1
      ? [...previous, { name, items, reminder }]
      : previous.map((p, i) => (i === existingIndex ? { name, items, reminder } : p));
    await allowReminder(reminder);
    if (!(await persist(next))) return;

    setIsSaveVisible(false);
    setSaveName('');
    if (existingIndex === -1) {
      undo.show(APP_STRINGS.savedLists.saved(name));
    } else {
      // Já existia uma lista com esse nome: substitui na hora e oferece Desfazer, em vez de perguntar.
      undo.showUndo(APP_STRINGS.savedLists.replaced(name), () => { persist(previous); });
    }
  }, [saveName, saveReminder, items, savedPurchases, persist, allowReminder, undo]);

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
    saveReminder,
    setSaveReminder,
    setListReminder,
    handleSaveCurrentList,
    handleLoadSavedList,
    handleDeleteSavedList,
  };
};
