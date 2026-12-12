import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, SectionList, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, type TextInputInstance, type LayoutChangeEvent } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSharedValue } from 'react-native-reanimated';
import { Logo } from '@/components/logo';
import SplashScreen from '../SplashScreen';
import { QuickList, type Item } from '../../constants/constants';
import { useAuthAndDataLoading } from '../../hooks/useAuthAndDataLoading';
import { useShoppingList } from '../../hooks/useShoppingList';
import { useSavedLists } from '../../hooks/useSavedLists';
import { SaveListModal } from '../../components/modals/SaveListModal';
import { SavedListsModal } from '../../components/modals/SavedListsModal';
import { PreviewSavedListModal } from '../../components/modals/PreviewSavedListModal';
import { QuickListsModal } from '../../components/modals/QuickListsModal';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { IconButton, Snackbar, Fab, CompactTopBar, LargeTitle } from '../../components/common';
import { EntryBar } from '../../components/home/EntryBar';
import { SuggestionChips } from '../../components/home/SuggestionChips';
import { GroupHeader } from '../../components/home/GroupHeader';
import { ItemRow } from '../../components/home/ItemRow';
import { EmptyState } from '../../components/home/EmptyState';
import { CategoryPickerSheet } from '../../components/sheets/CategoryPickerSheet';
import { ItemDetailsSheet } from '../../components/sheets/ItemDetailsSheet';
import { MenuSheet, type MenuEntry } from '../../components/sheets/MenuSheet';
import { useUndo } from '../../hooks/useUndo';
import { useItemEntry } from '../../hooks/useItemEntry';
import { useKeyboardVisible } from '../../hooks/useKeyboardVisible';
import { listSummary, type ListSection } from '../../utils/listOps';

export default function HomeScreen() {
  const [sortBy, setSortBy] = useState<'none' | 'alphabetical'>('none');
  const [isQuickListsModalVisible, setIsQuickListsModalVisible] = useState(false);
  const [previewQuickList, setPreviewQuickList] = useState<QuickList | null>(null);
  const [showQuickListPromptOnLogin, setShowQuickListPromptOnLogin] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [footerHeight, setFooterHeight] = useState(0);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const router = useRouter();
  const insets = useSafeAreaInsets(); // Reserva espaço para a barra de navegação do Android
  const inputRef = useRef<TextInputInstance>(null);
  const scrollY = useSharedValue(0);

  const {
    isLoggedIn, isAuthLoading, userName, isUserContextLoaded,
    handleLoginSuccess, handleLogout, items, setItems,
    savedPurchases, setSavedPurchases,
    quickLists, handleDeleteQuickList, settings
  } = useAuthAndDataLoading();

  const undo = useUndo();
  const keyboardVisible = useKeyboardVisible();

  const list = useShoppingList({ items, setItems, sortBy, undo });
  const { expandGroup } = list;

  const handleItemAdded = useCallback((item: Item) => {
    expandGroup(item.grupo);
    setLastAddedId(item.id);
  }, [expandGroup]);

  const entry = useItemEntry({ items, setItems, undo, onItemAdded: handleItemAdded });

  const {
    isSavedListsModalVisible, setIsSavedListsModalVisible, isSaveModalVisible, setIsSaveModalVisible,
    saveName, setSaveName, isPreviewModalVisible, setIsPreviewModalVisible,
    previewData, handleSaveCurrentList, handleLoadSavedList, handleOpenPreview, handleDeleteSavedList
  } = useSavedLists({ items, setItems, savedPurchases, setSavedPurchases, userName });

  const theme = useAppTheme();
  const isDark = settings.theme === 'dark';

  const handleLoginSuccessAndPromptCheck = async () => {
    await handleLoginSuccess();
    setShowQuickListPromptOnLogin(true);
  };

  useEffect(() => {
    if (isUserContextLoaded && showQuickListPromptOnLogin) {
      setShowQuickListPromptOnLogin(false); // Reseta o flag imediatamente para evitar repetição

      if (quickLists.length > 0) {
        const title = quickLists.length === 1
          ? "Existe listagem de não comprados"
          : `Existem ${quickLists.length} listagens de não comprados`;

        Alert.alert(
          title,
          "Deseja exibi-las?",
          [
            { text: "Agora não", style: "cancel" },
            { text: "Sim", onPress: () => setIsQuickListsModalVisible(true) }
          ]
        );
      }
    }
  }, [isUserContextLoaded, showQuickListPromptOnLogin, quickLists]);

  const handleConfirm = () => {
    router.push({ pathname: '/confirmacao', params: { sortBy } });
  };

  if (isAuthLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }}>
        <Logo />
        <ActivityIndicator size="large" color={theme.accent} style={{ marginTop: 20 }} />
      </View>
    );
  }

  if (!isLoggedIn) {
    return <SplashScreen onFinish={handleLoginSuccessAndPromptCheck} />;
  }

  const getExpirationInfo = (ql: QuickList) => {
    if (!ql.timestamp) return null;
    const daysElapsed = Math.floor((Date.now() - ql.timestamp) / (1000 * 60 * 60 * 24));
    const daysRemaining = settings.expirationDays - daysElapsed;
    return {
      daysRemaining,
      isExpired: daysRemaining <= 0,
      text: daysRemaining <= 0 ? 'Expirada' : `Expira em ${daysRemaining}d`
    };
  };

  const handleQuickListLoad = (item: QuickList) => {
    const confirmLoad = () => {
      list.handleLoadQuickListItems(item.items);
      handleDeleteQuickList(item.id);
      setIsQuickListsModalVisible(false);
      Alert.alert('Sucesso', 'A lista foi substituída pelos itens da listagem rápida.');
    };

    if (items.length > 0) {
      Alert.alert('Substituir Lista?', 'Sua lista atual já possui itens.', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Substituir Tudo', style: 'destructive', onPress: confirmLoad }
      ]);
    } else {
      confirmLoad();
    }
  };

  const menuEntries: MenuEntry[] = [
    { key: 'sort-category', icon: 'category', label: APP_STRINGS.menu.sortByCategory, checked: sortBy === 'none', onPress: () => setSortBy('none') },
    { key: 'sort-az', icon: 'sort-by-alpha', label: APP_STRINGS.menu.sortAlphabetical, checked: sortBy === 'alphabetical', onPress: () => setSortBy('alphabetical') },
    { key: 'save', icon: 'bookmark-add', label: APP_STRINGS.menu.saveList, disabled: items.length === 0, onPress: () => setIsSaveModalVisible(true) },
    { key: 'clear', icon: 'delete-sweep', label: APP_STRINGS.menu.clearList, destructive: true, disabled: items.length === 0, onPress: list.clearList },
    { key: 'profile', icon: 'switch-account', label: APP_STRINGS.menu.switchProfile(userName), onPress: handleLogout },
    { key: 'settings', icon: 'settings', label: APP_STRINGS.menu.settings, onPress: () => router.push('/configuracao') },
  ];

  const headerActions = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <IconButton
        icon="list-alt"
        variant="ghost"
        badge={savedPurchases.length}
        accessibilityLabel={APP_STRINGS.buttons.savedLists}
        onPress={() => setIsSavedListsModalVisible(true)}
      />
      {quickLists.length > 0 && (
        <IconButton
          icon="flash-on"
          variant="ghost"
          color={theme.orange}
          badge={quickLists.length}
          accessibilityLabel={APP_STRINGS.buttons.quickLists}
          onPress={() => setIsQuickListsModalVisible(true)}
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
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: theme.background }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <CompactTopBar title={APP_STRINGS.home.title} scrollY={scrollY} actions={headerActions} />

      <SectionList<Item, ListSection>
        sections={list.sections}
        keyExtractor={item => item.id}
        renderSectionHeader={({ section }) => (
          <GroupHeader grupo={section.grupo} count={section.count} collapsed={section.collapsed} onToggle={list.toggleGroup} />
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
        ListHeaderComponent={<LargeTitle title={APP_STRINGS.home.title} subtitle={listSummary(items)} />}
        ListEmptyComponent={<EmptyState frequent={entry.frequent} onSelect={entry.selectSuggestion} />}
        onScroll={e => scrollY.set(e.nativeEvent.contentOffset.y)}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingBottom: 88 }}
        style={{ flex: 1 }}
      />

      {/* Rodapé: aviso, chips e barra de entrada. Com o teclado aberto, ele já cobre a barra de navegação. */}
      <View
        onLayout={(e: LayoutChangeEvent) => setFooterHeight(e.nativeEvent.layout.height)}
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
        />
      </View>

      <Fab
        icon="shopping-cart-checkout"
        accessibilityLabel={APP_STRINGS.buttons.goShopping}
        onPress={handleConfirm}
        visible={!keyboardVisible}
        disabled={items.length === 0}
        bottom={footerHeight + 12}
      />

      <CategoryPickerSheet {...entry.categorySheet} />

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

      <SaveListModal
        visible={isSaveModalVisible}
        saveName={saveName}
        setSaveName={setSaveName}
        savedPurchasesCount={savedPurchases.length}
        onSave={handleSaveCurrentList}
        onCancel={() => setIsSaveModalVisible(false)}
      />

      <SavedListsModal
        visible={isSavedListsModalVisible}
        savedPurchases={savedPurchases}
        onOpenPreview={handleOpenPreview}
        onDeleteList={handleDeleteSavedList}
        onClose={() => setIsSavedListsModalVisible(false)}
      />

      <PreviewSavedListModal
        visible={isPreviewModalVisible}
        previewData={previewData}
        onLoadList={handleLoadSavedList}
        onCancel={() => setIsPreviewModalVisible(false)}
      />

      <QuickListsModal
        visible={isQuickListsModalVisible}
        quickLists={quickLists}
        onClose={() => setIsQuickListsModalVisible(false)}
        onPreview={setPreviewQuickList}
        onLoad={handleQuickListLoad}
        onDelete={handleDeleteQuickList}
        getExpirationInfo={getExpirationInfo}
      />

      <PreviewSavedListModal
        visible={!!previewQuickList}
        previewData={previewQuickList ? { name: `Itens de ${previewQuickList.date}`, items: previewQuickList.items } : null}
        onCancel={() => setPreviewQuickList(null)}
      />
    </KeyboardAvoidingView>
  );
}
