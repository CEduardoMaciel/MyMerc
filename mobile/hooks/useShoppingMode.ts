import { useCallback, useEffect, useMemo, useRef, useState, type SetStateAction } from 'react';
import { Alert } from 'react-native';
import { GRUPOS, type Item, type QuickList, type SummaryData } from '../constants/constants';
import { APP_STRINGS } from '../constants/strings';
import { handleError } from '../constants/errorHandler';
import { haptics } from '../services/haptics';
import { storageService } from '../services/storageService';
import { decrementQuantity, incrementQuantity } from '../utils/listOps';
import {
  buildShoppingItems, buildShoppingSections, emptySession, getProgress, markStarted, reconcileSession, removeExtra,
  applyShoppingItems, restoreExtra, restoreRestartedSession, setItemReason, setItemStatus, setSessionQuantity, type ShoppingSession,
} from '../utils/shoppingSession';
import type { NotBoughtReason } from '../utils/notBoughtReason';
import { useAuthAndDataLoading } from './useAuthAndDataLoading';
import { LOCAL_USER } from '../app/utils';
import { MAX_SAVED_LISTS } from './useSavedLists';
import type { useUndo } from './useUndo';
import { buildCelebration, type Celebration } from '../utils/celebration';
import { achievementLines, addPurchaseRecord, buildPurchaseRecord } from '../utils/purchaseHistory';

/** Identifica um conjunto de itens com suas quantidades, para saber se mudou desde que foi salvo. */
const signature = (items: Item[]) => items.map(i => `${i.id}:${i.quantidade}`).sort().join('|');

/** Tempo em que o item marcado continua no grupo antes de descer para "No carrinho" (RF06). */
export const SETTLE_DELAY_MS = 500;
export const MAX_QUICK_LISTS = 3;

interface UseShoppingModeProps {
  sortBy: 'none' | 'alphabetical';
  undo: Pick<ReturnType<typeof useUndo>, 'show' | 'showUndo'>;
}

/**
 * Modo compras (RF06): marcar com um toque, comprar depois, itens extras, progresso
 * e a compra salva a cada mudança, para sair e voltar sem perder nada.
 */
export const useShoppingMode = ({ sortBy, undo }: UseShoppingModeProps) => {
  const { items: list, setItems, savedPurchases, setSavedPurchases, quickLists, saveQuickLists } = useAuthAndDataLoading();
  const user = LOCAL_USER;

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
    const previous = current.statuses[item.id] ?? 'pending';
    stopSettling(item.id);
    update(s => setItemStatus(s, item.id, 'not_purchased'));
    setDetailsId(null);
    haptics.medium();
    // Desfazer volta só o estado deste item; o que foi marcado depois continua marcado.
    undo.showUndo(APP_STRINGS.shopping.movedToNotFound(item.name), () => update(s => setItemStatus(s, item.id, previous)));
  }, [current, update, stopSettling, undo]);

  const restoreItem = useCallback((item: Item) => {
    update(s => setItemStatus(s, item.id, 'pending'));
    undo.show(APP_STRINGS.shopping.restored(item.name));
  }, [update, undo]);

  const deleteExtra = useCallback((item: Item) => {
    const index = current.extras.findIndex(e => e.id === item.id);
    const extra = current.extras[index] ?? item;
    const status = current.statuses[item.id];
    stopSettling(item.id);
    update(s => removeExtra(s, item.id));
    setDetailsId(null);
    haptics.medium();
    undo.showUndo(APP_STRINGS.shopping.extraDeleted(item.name), () => update(s => restoreExtra(s, extra, index, status)));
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
    undo.showUndo(APP_STRINGS.shopping.restarted, () => update(s => restoreRestartedSession(s, snapshot)));
  }, [current, update, undo]);

  const toggleGroup = useCallback((key: string) => {
    setCollapsed(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }, []);

  /**
   * Para a barra de entrada: recebe todos os itens da compra. Item que já está na lista soma a quantidade nele;
   * item novo vira extra (com estrela), sem afetar a lista original.
   */
  const setShoppingItems = useCallback((change: SetStateAction<Item[]>) => update(s => {
    const all = buildShoppingItems(list, s);
    return applyShoppingItems(s, list, typeof change === 'function' ? change(all) : change);
  }), [update, list]);

  // ---- Finalizar ----

  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [isSummaryVisible, setIsSummaryVisible] = useState(false);
  const [isSavePurchaseVisible, setIsSavePurchaseVisible] = useState(false);
  const [purchaseName, setPurchaseName] = useState('');
  // O que já foi salvo e gerado. Se a pessoa volta à compra e muda os itens, os botões do resumo reativam.
  const [savedSignature, setSavedSignature] = useState<string | null>(null);
  const [quickListSignature, setQuickListSignature] = useState<string | null>(null);
  const purchaseSaved = summary !== null && savedSignature === signature(summary.confirmedItemsList);
  const quickListGenerated = summary !== null && quickListSignature === signature(summary.notPurchasedItems);
  // Trava contra toque duplo: salvar, gerar e finalizar esperam o armazenamento antes de fechar.
  const busy = useRef(false);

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

  /** Motivo de um item não comprado, escolhido no resumo (opcional). O resumo aberto é atualizado junto. */
  const setReason = useCallback((item: Item, reason: NotBoughtReason | null) => {
    update(s => setItemReason(s, item.id, reason));
    haptics.light();
    const apply = (list: Item[]) => list.map(i => (i.id === item.id ? { ...i, motivo: reason ?? undefined } : i));
    setSummary(prev => prev && {
      ...prev,
      allItemsList: apply(prev.allItemsList),
      notPurchasedItems: apply(prev.notPurchasedItems),
      remainingItemsList: apply(prev.remainingItemsList),
    });
  }, [update]);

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
    if (!name || !summary || busy.current) return;
    if (savedPurchases.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      Alert.alert(APP_STRINGS.confirmation.alerts.errorSaveTitle, APP_STRINGS.confirmation.alerts.errorNameExists);
      return;
    }
    if (savedPurchases.length >= MAX_SAVED_LISTS) {
      Alert.alert(APP_STRINGS.confirmation.alerts.limitReached, APP_STRINGS.confirmation.alerts.limitSavedPurchases);
      return;
    }
    busy.current = true;
    try {
      // Extras viram itens comuns na lista salva; com a estrela, não daria para excluí-los numa próxima compra.
      const itemsToSave = summary.confirmedItemsList.map((i): Item => ({ ...i, status: 'pending', isConfirmed: false, isConfirming: false, isTemp: false }));
      const next = [...savedPurchases, { name, items: itemsToSave }];
      await storageService.savePurchases(user, next);
      setSavedPurchases(next);
      setSavedSignature(signature(summary.confirmedItemsList));
      closeSavePurchase();
    } catch (error) {
      handleError(error, 'savePurchase', APP_STRINGS.confirmation.alerts.errorSavePurchase);
    } finally {
      busy.current = false;
    }
  }, [purchaseName, summary, savedPurchases, setSavedPurchases, user, closeSavePurchase]);

  /** Gera a listagem rápida com os itens de Comprar depois, para a próxima compra. */
  const generateQuickList = useCallback(async (): Promise<boolean> => {
    if (!summary || summary.notPurchasedItems.length === 0 || busy.current) return false;
    if (quickLists.length >= MAX_QUICK_LISTS) {
      Alert.alert(APP_STRINGS.confirmation.alerts.limitReached, APP_STRINGS.confirmation.alerts.limitQuickLists);
      return false;
    }
    busy.current = true;
    try {
      const newList: QuickList = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString('pt-BR'),
        timestamp: Date.now(),
        items: summary.notPurchasedItems.map((i): Item => ({ ...i, status: 'pending', motivo: undefined, isConfirmed: false, isTemp: false })),
      };
      await saveQuickLists([newList, ...quickLists]);
      setQuickListSignature(signature(summary.notPurchasedItems));
      return true;
    } catch (error) {
      handleError(error, 'generateQuickList', APP_STRINGS.confirmation.alerts.quickListError);
      return false;
    } finally {
      busy.current = false;
    }
  }, [summary, quickLists, saveQuickLists]);

  /** Encerra a compra: a lista e a compra salva são apagadas. Devolve o cartão de conquista (null num toque repetido). */
  const finish = useCallback(async (): Promise<Celebration | null> => {
    if (busy.current) return null;
    busy.current = true;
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
    busy.current = false;
    return celebration;
  }, [setItems, user, shoppingItems, current.startedAt]);

  return {
    loading: session === null,
    shoppingItems,
    sections,
    progress,
    notFoundItems,
    extras: current.extras,
    setShoppingItems,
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
      setReason,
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
