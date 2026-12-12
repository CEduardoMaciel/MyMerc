import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { GRUPOS, type Item, type QuickList, type SummaryData } from '../constants/constants';
import { APP_STRINGS } from '../constants/strings';
import { handleError } from '../constants/errorHandler';
import { haptics } from '../services/haptics';
import { storageService } from '../services/storageService';
import { decrementQuantity, incrementQuantity } from '../utils/listOps';
import {
  buildShoppingItems, buildShoppingSections, emptySession, getProgress, markStarted, reconcileSession, removeExtra,
  setExtras, setItemStatus, setSessionQuantity, type ShoppingSession,
} from '../utils/shoppingSession';
import { useAuthAndDataLoading } from './useAuthAndDataLoading';
import { MAX_SAVED_LISTS } from './useSavedLists';
import type { useUndo } from './useUndo';
import { buildCelebration, type Celebration } from '../utils/celebration';
import { achievementLines, addPurchaseRecord, buildPurchaseRecord } from '../utils/purchaseHistory';

/** Tempo em que o item marcado continua no grupo antes de descer para "No carrinho" (RF06). */
export const SETTLE_DELAY_MS = 500;
export const MAX_QUICK_LISTS = 3;

interface UseShoppingModeProps {
  sortBy: 'none' | 'alphabetical';
  undo: Pick<ReturnType<typeof useUndo>, 'show' | 'showUndo'>;
}

/**
 * Modo compras (RF06): marcar com um toque, não encontrados, itens extras, progresso
 * e a compra salva a cada mudança, para sair e voltar sem perder nada.
 */
export const useShoppingMode = ({ sortBy, undo }: UseShoppingModeProps) => {
  const { items: list, setItems, userName, savedPurchases, setSavedPurchases, quickLists, saveQuickLists } = useAuthAndDataLoading();
  const user = userName.toLowerCase();

  /** Null enquanto a compra salva é carregada. */
  const [session, setSession] = useState<ShoppingSession | null>(null);
  const [settling, setSettling] = useState<ReadonlySet<string>>(new Set());
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    let active = true;
    storageService.getShoppingSession(user)
      .then(saved => { if (active) setSession(reconcileSession(saved, list)); })
      .catch(error => {
        console.error('Erro ao carregar a compra salva:', error);
        if (active) setSession(emptySession());
      });
    return () => { active = false; };
    // Carrega só ao entrar no modo compras; a lista original não muda enquanto ele está aberto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  /** Aplica uma mudança e grava a compra (RF06: o progresso fica salvo a cada mudança). */
  const update = useCallback((change: (s: ShoppingSession) => ShoppingSession) => {
    setSession(prev => {
      if (!prev) return prev;
      const next = markStarted(change(prev), Date.now());
      storageService.saveShoppingSession(user, next).catch(error => console.error('Erro ao salvar a compra:', error));
      return next;
    });
  }, [user]);

  const current = session ?? emptySession();
  const shoppingItems = useMemo(() => buildShoppingItems(list, current), [list, current]);
  const sections = useMemo(
    () => buildShoppingSections(shoppingItems, sortBy, collapsed, GRUPOS, settling),
    [shoppingItems, sortBy, collapsed, settling],
  );
  const progress = useMemo(() => getProgress(shoppingItems), [shoppingItems]);
  const notFoundItems = useMemo(() => shoppingItems.filter(i => i.status === 'not_purchased'), [shoppingItems]);
  const detailsItem = useMemo(() => shoppingItems.find(i => i.id === detailsId) ?? null, [shoppingItems, detailsId]);

  // Todos os itens resolvidos: vibração de sucesso (RF06/RF07). Só na transição, não ao abrir a tela.
  const showMessage = undo.show;
  const wasResolved = useRef<boolean | null>(null);
  useEffect(() => {
    if (session === null) return;
    if (wasResolved.current === false && progress.allResolved) {
      haptics.success();
      showMessage(APP_STRINGS.shopping.allResolved);
    }
    wasResolved.current = progress.allResolved;
  }, [progress.allResolved, session, showMessage]);

  const stopSettling = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setSettling(prev => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  /** Toque na linha: marca como comprado (desce para o carrinho depois de meio segundo) ou desmarca. */
  const toggleItem = useCallback((item: Item) => {
    if (item.status === 'confirmed') {
      stopSettling(item.id);
      update(s => setItemStatus(s, item.id, 'pending'));
      return;
    }
    update(s => setItemStatus(s, item.id, 'confirmed'));
    haptics.light();
    setSettling(prev => new Set(prev).add(item.id));
    timers.current.set(item.id, setTimeout(() => stopSettling(item.id), SETTLE_DELAY_MS));
  }, [update, stopSettling]);

  const markNotFound = useCallback((item: Item) => {
    const snapshot = current;
    stopSettling(item.id);
    update(s => setItemStatus(s, item.id, 'not_purchased'));
    setDetailsId(null);
    haptics.medium();
    undo.showUndo(APP_STRINGS.shopping.movedToNotFound(item.name), () => update(() => snapshot));
  }, [current, update, stopSettling, undo]);

  const restoreItem = useCallback((item: Item) => {
    update(s => setItemStatus(s, item.id, 'pending'));
    undo.show(APP_STRINGS.shopping.restored(item.name));
  }, [update, undo]);

  const deleteExtra = useCallback((item: Item) => {
    const snapshot = current;
    stopSettling(item.id);
    update(s => removeExtra(s, item.id));
    setDetailsId(null);
    haptics.medium();
    undo.showUndo(APP_STRINGS.shopping.extraDeleted(item.name), () => update(() => snapshot));
  }, [current, update, stopSettling, undo]);

  const setQuantity = useCallback((item: Item, q: number) => update(s => setSessionQuantity(s, item.id, q)), [update]);
  const increment = useCallback((item: Item) => { setQuantity(item, incrementQuantity(item.quantidade)); haptics.light(); }, [setQuantity]);
  const decrement = useCallback((item: Item) => { setQuantity(item, decrementQuantity(item.quantidade)); haptics.light(); }, [setQuantity]);

  /** Recomeçar compra (menu ⋯): desmarca tudo e remove os extras, com Desfazer. */
  const restart = useCallback(() => {
    const snapshot = current;
    timers.current.forEach(clearTimeout);
    timers.current.clear();
    setSettling(new Set());
    update(() => emptySession());
    undo.showUndo(APP_STRINGS.shopping.restarted, () => update(() => snapshot));
  }, [current, update, undo]);

  const toggleGroup = useCallback((key: string) => {
    setCollapsed(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }, []);

  /** Extras para a barra de entrada: entram com estrela e não afetam a lista original. */
  const setExtraItems = useCallback((extras: Item[]) => update(s => setExtras(s, extras)), [update]);

  // ---- Finalizar ----

  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [isSummaryVisible, setIsSummaryVisible] = useState(false);
  const [isSavePurchaseVisible, setIsSavePurchaseVisible] = useState(false);
  const [purchaseName, setPurchaseName] = useState('');
  const [purchaseSaved, setPurchaseSaved] = useState(false);
  const [quickListGenerated, setQuickListGenerated] = useState(false);

  /** Botão finalizar: abre o resumo. Fechar o resumo volta para a compra. */
  const openSummary = useCallback(() => {
    const confirmed = shoppingItems.filter(i => i.status === 'confirmed');
    const notPurchased = shoppingItems.filter(i => i.status === 'not_purchased');
    const pending = shoppingItems.filter(i => i.status === 'pending');
    setSummary({
      totalItems: shoppingItems.length,
      confirmedItems: confirmed.length,
      notPurchasedItemsCount: notPurchased.length,
      remainingItems: pending.length,
      notPurchasedItems: notPurchased,
      allItemsList: shoppingItems,
      confirmedItemsList: confirmed,
      remainingItemsList: pending,
    });
    setIsSummaryVisible(true);
  }, [shoppingItems]);

  const openSavePurchase = useCallback(() => {
    setPurchaseName('');
    setIsSummaryVisible(false);
    setIsSavePurchaseVisible(true);
  }, []);

  const closeSavePurchase = useCallback(() => {
    setIsSavePurchaseVisible(false);
    setIsSummaryVisible(true);
  }, []);

  /** Salva os itens comprados como uma lista salva (também atualiza o contador da tela inicial). */
  const savePurchase = useCallback(async () => {
    const name = purchaseName.trim();
    if (!name || !summary) return;
    if (savedPurchases.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      Alert.alert(APP_STRINGS.confirmation.alerts.errorSaveTitle, APP_STRINGS.confirmation.alerts.errorNameExists);
      return;
    }
    if (savedPurchases.length >= MAX_SAVED_LISTS) {
      Alert.alert(APP_STRINGS.confirmation.alerts.limitReached, APP_STRINGS.confirmation.alerts.limitSavedPurchases);
      return;
    }
    try {
      const itemsToSave = summary.confirmedItemsList.map((i): Item => ({ ...i, status: 'pending', isConfirmed: false, isConfirming: false }));
      const next = [...savedPurchases, { name, items: itemsToSave }];
      await storageService.savePurchases(user, next);
      setSavedPurchases(next);
      setPurchaseSaved(true);
      closeSavePurchase();
    } catch (error) {
      handleError(error, 'savePurchase', APP_STRINGS.confirmation.alerts.errorSavePurchase);
    }
  }, [purchaseName, summary, savedPurchases, setSavedPurchases, user, closeSavePurchase]);

  /** Gera a listagem rápida com os não encontrados, para a próxima compra. */
  const generateQuickList = useCallback(async (): Promise<boolean> => {
    if (!summary || summary.notPurchasedItems.length === 0) return false;
    if (quickLists.length >= MAX_QUICK_LISTS) {
      Alert.alert(APP_STRINGS.confirmation.alerts.limitReached, APP_STRINGS.confirmation.alerts.limitQuickLists);
      return false;
    }
    try {
      const newList: QuickList = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString('pt-BR'),
        timestamp: Date.now(),
        items: summary.notPurchasedItems.map((i): Item => ({ ...i, status: 'pending', isConfirmed: false, isTemp: false })),
      };
      await saveQuickLists([newList, ...quickLists]);
      setQuickListGenerated(true);
      return true;
    } catch (error) {
      handleError(error, 'generateQuickList', APP_STRINGS.confirmation.alerts.quickListError);
      return false;
    }
  }, [summary, quickLists, saveQuickLists]);

  /** Encerra a compra: a lista e a compra salva são apagadas. Devolve o cartão de conquista. */
  const finish = useCallback(async (): Promise<Celebration> => {
    const finishedAt = Date.now();
    // Guarda a compra no histórico (padrões, ritmo, tempo de mercado) e vê se bateu algum marco.
    let extraLines: string[] = [];
    try {
      const before = await storageService.getPurchaseHistory(user);
      const after = addPurchaseRecord(before, buildPurchaseRecord(shoppingItems, current.startedAt, finishedAt));
      if (after !== before) await storageService.savePurchaseHistory(user, after);
      extraLines = achievementLines(before, after);
    } catch (error) {
      console.error('Erro ao guardar a compra no histórico:', error);
    }
    const celebration = buildCelebration({
      bought: shoppingItems.filter(i => i.status === 'confirmed').length,
      notFound: shoppingItems.filter(i => i.status === 'not_purchased').length,
      pending: shoppingItems.filter(i => i.status === 'pending').length,
      startedAt: current.startedAt,
      finishedAt,
      extraLines,
    });
    timers.current.forEach(clearTimeout);
    setIsSummaryVisible(false);
    setItems([]);
    haptics.success();
    try {
      await storageService.clearShoppingSession(user);
    } catch (error) {
      console.error('Erro ao encerrar a compra:', error);
    }
    return celebration;
  }, [setItems, user, shoppingItems, current.startedAt]);

  return {
    loading: session === null,
    shoppingItems,
    sections,
    progress,
    notFoundItems,
    extras: current.extras,
    setExtraItems,
    toggleItem,
    markNotFound,
    restoreItem,
    deleteExtra,
    increment,
    decrement,
    setQuantity,
    restart,
    toggleGroup,
    detailsItem,
    openDetails: (item: Item) => setDetailsId(item.id),
    closeDetails: () => setDetailsId(null),
    checkout: {
      summary,
      isSummaryVisible,
      openSummary,
      closeSummary: () => setIsSummaryVisible(false),
      isSavePurchaseVisible,
      openSavePurchase,
      closeSavePurchase,
      purchaseName,
      setPurchaseName,
      savePurchase,
      purchaseSaved,
      generateQuickList,
      quickListGenerated,
      finish,
    },
  };
};
