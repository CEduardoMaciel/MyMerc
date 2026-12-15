import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { Item } from '../constants/constants';
import { APP_STRINGS } from '../constants/strings';
import { TIPS } from '../constants/tips';
import { storageService } from '../services/storageService';
import {
  buildBanners, countDismissedBanners, markCopiedSeen, dismissBanner, emptyBannerState, pruneBannerState, recordBannerUse, restoreDismissedBanners,
  type Banner, type BuildBannersInput, type BannerKind, type BannerState,
} from '../utils/banners';
import type { ItemHistory } from '../utils/itemHistory';
import type { PurchaseRecord } from '../utils/purchaseHistory';
import { buildShoppingItems, getProgress, reconcileSession } from '../utils/shoppingSession';
import { useAuthAndDataLoading } from './useAuthAndDataLoading';
import { LOCAL_USER } from '../app/utils';
import { useItemHistory } from './useItemHistory';
import { useCopiedList } from './useCopiedList';
import { MAX_SAVED_LISTS } from './useSavedLists';
import type { useUndo } from './useUndo';

/** Lista e histórico de quando a tela ganhou foco. As sugestões vêm daqui, para não sumirem a cada toque. */
interface SuggestionBase {
  user: string;
  items: Item[];
  history: ItemHistory;
}

const isEmpty = (o: object) => Object.keys(o).length === 0;

/**
 * Banners da tela inicial: monta os cartões, guarda o que foi dispensado e aprende com o uso.
 * As sugestões ficam paradas enquanto a pessoa está na tela: um chip tocado ganha ✓ em vez de sumir.
 */
export const useBanners = ({ items, undo }: { items: Item[]; undo: Pick<ReturnType<typeof useUndo>, 'show' | 'showUndo'> }) => {
  const { savedPurchases, quickLists, settings } = useAuthAndDataLoading();
  const { history } = useItemHistory();
  const clipboard = useCopiedList();
  const user = LOCAL_USER;

  const [stored, setStored] = useState<{ user: string; state: BannerState } | null>(null);
  const [shopping, setShopping] = useState<{ inCart: number; total: number } | null>(null);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [base, setBase] = useState<SuggestionBase | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // Primeira montagem, ou o histórico terminou de carregar depois da lista: refaz a base das sugestões.
  if (!base || base.user !== user || (isEmpty(base.history) && !isEmpty(history))) {
    setBase({ user, items, history });
  }

  useEffect(() => {
    if (!user) return;
    let active = true;
    storageService.getBannerState(user)
      .then(state => { if (active) setStored({ user, state: pruneBannerState(state, Date.now()) }); })
      .catch(error => {
        console.error('Erro ao carregar banners:', error);
        if (active) setStored({ user, state: emptyBannerState() });
      });
    return () => { active = false; };
  }, [user]);

  // Ao voltar para a tela (ex.: saindo do modo compras): relê a compra em andamento e renova as sugestões.
  useFocusEffect(useCallback(() => {
    if (!user) return;
    let active = true;
    setNow(Date.now());
    setBase(null);
    storageService.getShoppingSession(user)
      .then(saved => {
        if (!active) return;
        if (!saved) { setShopping(null); return; }
        const progress = getProgress(buildShoppingItems(items, reconcileSession(saved, items)));
        const started = progress.resolved > 0 || saved.extras.length > 0;
        setShopping(started ? { inCart: progress.inCart, total: progress.total } : null);
      })
      .catch(error => console.error('Erro ao ler a compra em andamento:', error));
    storageService.getPurchaseHistory(user)
      .then(records => { if (active) setPurchases(records); })
      .catch(error => console.error('Erro ao ler o histórico de compras:', error));
    return () => { active = false; };
    // A lista é lida só ao ganhar foco; mudanças nela durante a tela não mudam a compra salva.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]));

  const state = stored?.user === user ? stored.state : null;

  const input = useMemo((): BuildBannersInput | null => {
    if (!state || !base) return null;
    return {
      items,
      suggestionItems: base.items,
      history: base.history,
      savedLists: savedPurchases,
      quickLists,
      purchases,
      clipboard,
      hasReminders: settings.notifications.shoppingReminder !== null || savedPurchases.some(l => !!l.reminder),
      shopping,
      state,
      tips: TIPS,
      maxSavedLists: MAX_SAVED_LISTS,
      now,
    };
  }, [state, base, items, savedPurchases, quickLists, purchases, clipboard, settings.notifications.shoppingReminder, shopping, now]);

  const banners = useMemo(() => (input ? buildBanners(input) : []), [input]);
  /** Banners escondidos por terem sido dispensados: o botão ao lado da saudação traz de volta. */
  const dismissedCount = useMemo(() => (input ? countDismissedBanners(input) : 0), [input]);

  /** Lista copiada ainda não usada nem descartada (as outras nem viram banner). */
  const copiedToOpen = useMemo(() => {
    const b = banners.find(x => x.kind === 'clipboard');
    return b && b.kind === 'clipboard' ? b : null;
  }, [banners]);

  const persist = useCallback((next: BannerState) => {
    setStored({ user, state: next });
    storageService.saveBannerState(user, next).catch(error => console.error('Erro ao salvar banners:', error));
  }, [user]);

  /** Dispensa o banner por alguns dias, com Desfazer. Dica dispensada não volta. */
  const dismiss = useCallback((banner: Banner, withUndo = true) => {
    if (!state) return;
    const previous = state;
    // A lista copiada não volta depois de alguns dias: ✕ descarta de vez (ainda com Desfazer).
    if (banner.kind === 'clipboard') {
      persist(markCopiedSeen(state, banner.id));
      if (withUndo) undo.showUndo(APP_STRINGS.paste.copiedDiscarded, () => persist(previous));
      return;
    }
    persist(dismissBanner(state, banner, Date.now()));
    if (withUndo) undo.showUndo(APP_STRINGS.banners.dismissed, () => persist(previous));
  }, [state, persist, undo]);

  /** A lista copiada foi importada: não volta a ser avisada, mesmo que continue copiada. */
  const markCopiedUsed = useCallback((id: string) => {
    if (state) persist(markCopiedSeen(state, id));
  }, [state, persist]);

  /** "Descartar" na prévia da lista copiada: some do banner e não abre mais, com Desfazer. */
  const discardCopied = useCallback((id: string) => {
    if (!state) return;
    const previous = state;
    persist(markCopiedSeen(state, id));
    undo.showUndo(APP_STRINGS.paste.copiedDiscarded, () => persist(previous));
  }, [state, persist, undo]);

  /** Registra que a pessoa usou um banner desse tipo: ele passa a aparecer antes. */
  const markUsed = useCallback((kind: BannerKind) => {
    if (state) persist(recordBannerUse(state, kind));
  }, [state, persist]);

  /** Botão ao lado da saudação: traz de volta os banners dispensados, com Desfazer. */
  const restoreDismissed = useCallback(() => {
    if (!state) return;
    const previous = state;
    persist(restoreDismissedBanners(state));
    undo.showUndo(APP_STRINGS.banners.restored, () => persist(previous));
  }, [state, persist, undo]);

  /** A lista foi descartada: não há mais compra em andamento para retomar. */
  const forgetShopping = useCallback(() => setShopping(null), []);

  return { banners, forgetShopping, copiedToOpen, markCopiedUsed, discardCopied, dismiss, markUsed, purchases, restoreDismissed, dismissedCount };
};
