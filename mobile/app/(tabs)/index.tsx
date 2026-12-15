import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { View, Text, SectionList, KeyboardAvoidingView, Platform, AppState, type TextInputInstance } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSharedValue } from 'react-native-reanimated';
import SplashScreen from '../SplashScreen';
import { QuickList, type Item } from '../../constants/constants';
import { useAuthAndDataLoading } from '../../hooks/useAuthAndDataLoading';
import { useNotificationResponse, useNotificationSync } from '../../hooks/useNotifications';
import { notificationService } from '../../services/notifications';
import { describeReminder, type Reminder } from '../../utils/reminders';
import { useShoppingList } from '../../hooks/useShoppingList';
import { useSavedLists, MAX_SAVED_LISTS } from '../../hooks/useSavedLists';
import { SaveListSheet } from '../../components/sheets/SaveListSheet';
import { SavedListPreviewSheet } from '../../components/sheets/SavedListPreviewSheet';
import { SavedListsSheet } from '../../components/sheets/SavedListsSheet';
import { BannerCarousel } from '../../components/home/banners/BannerCarousel';
import { RestoreBannersButton } from '../../components/home/banners/RestoreBannersButton';
import { useBanners } from '../../hooks/useBanners';
import { normalizeKey } from '../../utils/text';
import { greetingFor } from '../../utils/greeting';
import { estimateMinutes } from '../../utils/purchaseHistory';
import { QuickListsSheet } from '../../components/sheets/QuickListsSheet';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { useScreenCover } from '../../hooks/useScreenCover';
import { IconButton, ScreenLoader, Snackbar, Fab, CompactTopBar, LargeTitle, Watermark } from '../../components/common';
import { EntryBar } from '../../components/home/EntryBar';
import { SuggestionChips } from '../../components/home/SuggestionChips';
import { GroupHeader } from '../../components/home/GroupHeader';
import { ItemRow } from '../../components/home/ItemRow';
import { EmptyState } from '../../components/home/EmptyState';
import { CategoryPickerSheet } from '../../components/sheets/CategoryPickerSheet';
import { PasteListSheet } from '../../components/sheets/PasteListSheet';
import { shareList } from '../../services/share';
import type { SharedList } from '../../utils/shareList';
import { ItemDetailsSheet } from '../../components/sheets/ItemDetailsSheet';
import { MenuSheet, type MenuEntry } from '../../components/sheets/MenuSheet';
import { DraftListSheet } from '../../components/sheets/DraftListSheet';
import { isDraftStale } from '../../utils/draftList';
import { useGroupReveal } from '../../hooks/useGroupReveal';
import { useUndo } from '../../hooks/useUndo';
import { useItemEntry } from '../../hooks/useItemEntry';
import { useKeyboardVisible } from '../../hooks/useKeyboardVisible';
import { listSummary, type ListSection } from '../../utils/listOps';
import { haptics } from '../../services/haptics';

export default function HomeScreen() {
  const [sortBy, setSortBy] = useState<'none' | 'alphabetical'>('none');
  const [isQuickListsVisible, setIsQuickListsVisible] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [isSavedListsVisible, setIsSavedListsVisible] = useState(false);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const router = useRouter();
  const insets = useSafeAreaInsets(); // Reserva espaço para a barra de navegação do Android
  const inputRef = useRef<TextInputInstance>(null);
  const scrollY = useSharedValue(0);

  const {
    isLoading, hasEntered, enter, draft, askAboutDraft, keepDraft, discardDraft, items, setItems,
    savedPurchases, setSavedPurchases,
    quickLists, saveQuickLists, settings, updateSettings
  } = useAuthAndDataLoading();

  const [listReady, setListReady] = useState(false);
  const { covered, canMount } = useScreenCover(listReady, !isLoading && hasEntered);

  const undo = useUndo();
  const keyboardVisible = useKeyboardVisible();

  const list = useShoppingList({ items, setItems, sortBy, undo });
  const { expandGroup } = list;
  const { areaRef, listProps, pressGroup } = useGroupReveal<Item, ListSection>();

  const handleItemAdded = useCallback((item: Item) => {
    expandGroup(item.grupo);
    setLastAddedId(item.id);
  }, [expandGroup]);

  const entry = useItemEntry({ items, setItems, undo, onItemAdded: handleItemAdded });

  const saved = useSavedLists({ items, setItems, savedPurchases, setSavedPurchases, undo });

  const banners = useBanners({ items, undo });

  useNotificationSync(banners.purchases);

  // Lista copiada (do WhatsApp, por exemplo): abre a prévia sozinha, para ficar claro que tem uma lista pronta
  // para importar. Abre uma vez cada vez que o app é aberto, até a lista ser importada ou descartada.
  /** Lista copiada aberta na prévia agora (null: a prévia é de um texto colado na barra, ou está fechada). */
  const [copiedInSheet, setCopiedInSheet] = useState<string | null>(null);
  const openedThisSession = useRef(new Set<string>());
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'background') openedThisSession.current.clear();
    });
    return () => subscription.remove();
  }, []);

  // Voltar depois de muito tempo é como abrir de novo: o Android costuma manter o app vivo ao "fechar".
  // Só com esta tela à frente, para não interromper uma compra em andamento.
  useFocusEffect(useCallback(() => {
    let leftAt: number | null = null;
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'background') leftAt = Date.now();
      if (state === 'active') {
        if (isDraftStale(leftAt, Date.now())) askAboutDraft();
        leftAt = null;
      }
    });
    return () => subscription.remove();
  }, [askAboutDraft]));

  const { copiedToOpen } = banners;
  const { importList } = entry;
  const openCopied = useCallback((id: string, copied: SharedList) => {
    openedThisSession.current.add(id);
    setCopiedInSheet(id);
    importList(copied, APP_STRINGS.paste.copied(copied.title));
  }, [importList]);
  useEffect(() => {
    // Espera a tela aparecer, e a pergunta sobre a lista da última vez vem antes.
    if (covered || draft || !copiedToOpen || openedThisSession.current.has(copiedToOpen.id)) return;
    openCopied(copiedToOpen.id, copiedToOpen.list);
  }, [covered, draft, copiedToOpen, openCopied]);

  // Notificação tocada: entra direto (sem a tela de abertura) e abre o que ela anuncia.
  useNotificationResponse(target => {
    if (!hasEntered) enter();
    if (target.kind === 'quickLists' && quickLists.length > 0) setIsQuickListsVisible(true);
    if (target.kind === 'savedList') {
      const found = savedPurchases.find(l => l.name === target.name);
      if (found) saved.openPreview(found);
    }
  });

  /** Banner de sugestão: cria o lembrete de compra (pede a permissão antes), com Desfazer. */
  const handleCreateReminder = async (reminder: Reminder) => {
    if (!(await notificationService.requestPermission())) {
      undo.show(APP_STRINGS.notifications.denied);
      return;
    }
    const previous = settings;
    await updateSettings({ ...settings, notifications: { ...settings.notifications, shoppingReminder: reminder } });
    undo.showUndo(APP_STRINGS.notifications.created(describeReminder(reminder)), () => { updateSettings(previous); });
  };

  // Hora da saudação: renovada sempre que a tela volta a ficar visível.
  const [hour, setHour] = useState(() => new Date().getHours());
  useFocusEffect(useCallback(() => { setHour(new Date().getHours()); }, []));
  const listKeys = useMemo(() => new Set(items.map(i => normalizeKey(i.name))), [items]);

  const theme = useAppTheme();
  const isDark = settings.theme === 'dark';

  /** Fim da animação de abertura: se houver listagens de Comprar depois, avisa no rodapé com atalho para abri-las. */
  const handleEnter = () => {
    const loadedQuickLists = enter();
    if (loadedQuickLists.length > 0) {
      undo.show(APP_STRINGS.quickLists.available(loadedQuickLists.length), {
        icon: 'flash-on',
        accessibilityLabel: APP_STRINGS.buttons.quickLists,
        onPress: () => { undo.dismiss(); setIsQuickListsVisible(true); },
      });
    }
  };

  const handleConfirm = () => {
    router.push({ pathname: '/confirmacao', params: { sortBy } });
  };

  if (isLoading) {
    return <View style={{ flex: 1 }}><ScreenLoader visible /></View>;
  }

  if (!hasEntered) {
    return <SplashScreen onFinish={handleEnter} />;
  }

  /** A prévia aberta é de uma lista salva pela pessoa (e não da lista do mês montada pelo app). */
  const previewSaved = saved.previewList && savedPurchases.includes(saved.previewList) ? saved.previewList : null;

  const getExpirationInfo = (ql: QuickList) => {
    if (!ql.timestamp) return null;
    const daysElapsed = Math.floor((Date.now() - ql.timestamp) / (1000 * 60 * 60 * 24));
    const daysRemaining = settings.expirationDays - daysElapsed;
    return {
      daysRemaining,
      isExpired: daysRemaining <= 0,
      text: daysRemaining <= 0 ? APP_STRINGS.quickLists.expired : APP_STRINGS.quickLists.expiresIn(daysRemaining),
    };
  };

  /** Usa a listagem rápida no lugar da lista atual, na hora, com Desfazer (a listagem usada sai da lista de listagens). */
  const handleQuickListLoad = (ql: QuickList) => {
    const previousItems = items;
    const previousQuickLists = quickLists;
    list.handleLoadQuickListItems(ql.items);
    saveQuickLists(quickLists.filter(q => q.id !== ql.id));
    setIsQuickListsVisible(false);
    undo.showUndo(APP_STRINGS.quickLists.loaded, () => {
      setItems(previousItems);
      saveQuickLists(previousQuickLists);
    });
  };

  const handleQuickListDelete = (ql: QuickList) => {
    const previous = quickLists;
    saveQuickLists(quickLists.filter(q => q.id !== ql.id));
    haptics.medium();
    undo.showUndo(APP_STRINGS.quickLists.deleted(ql.date), () => saveQuickLists(previous));
  };

  const menuEntries: MenuEntry[] = [
    { key: 'sort-category', icon: 'category', label: APP_STRINGS.menu.sortByCategory, checked: sortBy === 'none', onPress: () => setSortBy('none') },
    { key: 'sort-az', icon: 'sort-by-alpha', label: APP_STRINGS.menu.sortAlphabetical, checked: sortBy === 'alphabetical', onPress: () => setSortBy('alphabetical') },
    { key: 'save', icon: 'bookmark-add', label: APP_STRINGS.menu.saveList, disabled: items.length === 0, onPress: saved.openSave },
    { key: 'clear', icon: 'delete-sweep', label: APP_STRINGS.menu.clearList, destructive: true, disabled: items.length === 0, onPress: list.clearList },
  ];

  // A saudação fica na barra fixa do topo, na linha dos ícones, para não gastar uma linha a mais antes da lista.
  const greeting = (
    <Text style={{ fontSize: 22, fontWeight: '800', letterSpacing: -0.5, color: theme.title }} accessibilityRole="header" numberOfLines={1}>
      {greetingFor(hour)}
    </Text>
  );

  const headerActions = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      {banners.dismissedCount > 0 && <RestoreBannersButton count={banners.dismissedCount} onPress={banners.restoreDismissed} />}
      {quickLists.length > 0 && (
        <IconButton
          icon="flash-on"
          variant="ghost"
          color={theme.orange}
          badge={quickLists.length}
          accessibilityLabel={APP_STRINGS.buttons.quickLists}
          onPress={() => setIsQuickListsVisible(true)}
        />
      )}
      <IconButton
        icon="settings"
        variant="ghost"
        color={theme.subtitle}
        accessibilityLabel={APP_STRINGS.buttons.settings}
        onPress={() => router.push('/configuracao')}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: theme.background }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {canMount && <>
      <CompactTopBar scrollY={scrollY} leading={greeting} actions={headerActions} />

      <View ref={areaRef} collapsable={false} style={{ flex: 1 }}>
        <SectionList<Item, ListSection>
          {...listProps}
          // Todos os itens montados de uma vez, atrás do logo: nada aparece aos poucos ao entrar nem ao rolar.
          initialNumToRender={list.sections.reduce((n, s) => n + s.data.length + 2, 0)}
          onContentSizeChange={() => { setListReady(true); listProps.onContentSizeChange(); }}
          sections={list.sections}
          keyExtractor={item => item.id}
          renderSectionHeader={({ section }) => (
            <GroupHeader
              compact
              grupo={section.grupo}
              count={section.count}
              collapsed={section.collapsed}
              onToggle={(grupo, tapY) => pressGroup(
                list.sections.findIndex(s => s.grupo === grupo), section.collapsed, () => list.toggleGroup(grupo), tapY,
              )}
            />
          )}
          renderItem={({ item }) => (
            <ItemRow
              item={item}
              animateIn={item.id === lastAddedId}
              onOpenDetails={list.openDetails}
              onIncrement={list.increment}
              onDecrement={list.decrement}
              onSetQuantity={list.setQuantity}
              onDelete={list.deleteItem}
            />
          )}
          stickySectionHeadersEnabled
          ListHeaderComponent={
            <>
              <BannerCarousel
                banners={banners.banners}
                listKeys={listKeys}
                onResume={() => { banners.markUsed('resume'); handleConfirm(); }}
                onImportCopied={(id, copied) => { banners.markUsed('clipboard'); openCopied(id, copied); }}
                onOpenQuickList={() => { banners.markUsed('quickList'); setIsQuickListsVisible(true); }}
                onAddSuggestion={(s, kind) => { banners.markUsed(kind); entry.addSuggestion(s); }}
                onAddAll={(list, kind) => { banners.markUsed(kind); entry.addSuggestions(list); }}
                onSaveCurrent={() => { banners.markUsed('saveCurrent'); saved.openSave(); }}
                onStartList={() => { banners.markUsed('rhythm'); inputRef.current?.focus(); }}
                onOpenSavedList={list => { banners.markUsed('monthly'); saved.openPreview(list); }}
                onOpenSavedLists={() => { banners.markUsed('savedList'); setIsSavedListsVisible(true); }}
                onCreateReminder={r => { banners.markUsed('reminder'); handleCreateReminder(r); }}
                onDismiss={banners.dismiss}
              />
              {/* Resumo da lista com compartilhar e ⋮: logo acima dos itens, para ficar claro que agem sobre a lista. */}
              <LargeTitle subtitle={listSummary(items, estimateMinutes(banners.purchases, items.length))}
                action={
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {items.length > 0 && (
                      <IconButton
                        icon="share"
                        variant="ghost"
                        color={theme.accent}
                        accessibilityLabel={APP_STRINGS.menu.shareList}
                        onPress={() => shareList(items)}
                      />
                    )}
                    <IconButton
                      icon="more-vert"
                      variant="ghost"
                      color={theme.subtitle}
                      accessibilityLabel={APP_STRINGS.buttons.more}
                      onPress={() => setIsMenuVisible(true)}
                    />
                  </View>
                }
              />
            </>
          }
          ListEmptyComponent={<EmptyState frequent={entry.frequent} onSelect={entry.addSuggestion} />}
          onScroll={e => scrollY.set(e.nativeEvent.contentOffset.y)}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingBottom: 16 }}
          style={{ flex: 1 }}
        />
        {items.length > 0 && <Watermark />}
      </View>

      {/* Rodapé: aviso, chips e barra de entrada. Com o teclado aberto, ele já cobre a barra de navegação. */}
      <View
        style={{ paddingHorizontal: 12, paddingTop: 4, paddingBottom: keyboardVisible ? 8 : 12 + insets.bottom, backgroundColor: theme.background }}
      >
        <Snackbar snackbar={undo.snackbar} style={{ marginBottom: 6 }} />
        <SuggestionChips suggestions={entry.suggestions} onSelect={entry.selectSuggestion} />
        <EntryBar
          ref={inputRef}
          value={entry.input}
          onChangeText={entry.setInput}
          onSubmit={entry.submit}
          canSubmit={entry.canSubmit}
          isDark={isDark}
          onFocus={() => entry.setFocused(true)}
          onBlur={() => entry.setFocused(false)}
          // Ir às compras fica na linha da entrada, sem cobrir a lista. Some com o teclado aberto para o campo ter espaço.
          trailing={
            <Fab
              icon="shopping-cart-checkout"
              accessibilityLabel={APP_STRINGS.buttons.goShopping}
              onPress={handleConfirm}
              visible={!keyboardVisible}
              disabled={items.length === 0}
            />
          }
        />
      </View>

      {/* Aberto por uma notificação, o painel que ela anuncia vem primeiro; trocar a lista nele dispensa a pergunta. */}
      <DraftListSheet
        items={covered || saved.previewList || isQuickListsVisible ? null : draft}
        onKeep={keepDraft}
        onDiscard={() => { banners.forgetShopping(); discardDraft(); }}
      />

      <CategoryPickerSheet {...entry.categorySheet} />

      <PasteListSheet
        {...entry.pasteSheet}
        currentItems={items}
        onConfirm={(drafts, mode) => {
          if (copiedInSheet) banners.markCopiedUsed(copiedInSheet);
          setCopiedInSheet(null);
          entry.pasteSheet.onConfirm(drafts, mode);
        }}
        onClose={() => { setCopiedInSheet(null); entry.pasteSheet.onClose(); }}
        onDiscard={copiedInSheet ? () => {
          banners.discardCopied(copiedInSheet);
          setCopiedInSheet(null);
          entry.pasteSheet.onClose();
        } : undefined}
      />

      <ItemDetailsSheet
        item={list.detailsItem}
        onClose={list.closeDetails}
        isDark={isDark}
        onIncrement={list.increment}
        onDecrement={list.decrement}
        onSetQuantity={list.setQuantity}
        onSave={list.saveDetails}
        onDelete={list.deleteItem}
      />

      <MenuSheet visible={isMenuVisible} onClose={() => setIsMenuVisible(false)} entries={menuEntries} />

      <SaveListSheet
        visible={saved.isSaveVisible}
        title={APP_STRINGS.sheets.saveList}
        description={APP_STRINGS.saveList.description}
        name={saved.saveName}
        onChangeName={saved.setSaveName}
        onSave={saved.handleSaveCurrentList}
        onClose={() => saved.setIsSaveVisible(false)}
        isDark={isDark}
        hint={APP_STRINGS.saveList.counter(savedPurchases.length, MAX_SAVED_LISTS)}
        reminder={saved.saveReminder}
        onChangeReminder={saved.setSaveReminder}
        reminderHour={settings.notifications.hour}
      />

      <SavedListsSheet
        visible={isSavedListsVisible}
        lists={savedPurchases}
        onLoad={saved.handleLoadSavedList}
        onDelete={saved.handleDeleteSavedList}
        onChangeReminder={saved.setListReminder}
        onClose={() => setIsSavedListsVisible(false)}
      />

      <SavedListPreviewSheet
        list={saved.previewList}
        onLoad={saved.handleLoadSavedList}
        onDelete={previewSaved ? saved.handleDeleteSavedList : undefined}
        onChangeReminder={previewSaved ? saved.setListReminder : undefined}
        onClose={saved.closePreview}
      />

      <QuickListsSheet
        visible={isQuickListsVisible}
        quickLists={quickLists}
        getExpirationInfo={getExpirationInfo}
        onLoad={handleQuickListLoad}
        onDelete={handleQuickListDelete}
        onClose={() => setIsQuickListsVisible(false)}
      />
      </>}
      <ScreenLoader visible={covered} />
    </KeyboardAvoidingView>
  );
}
