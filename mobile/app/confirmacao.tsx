import React, { useCallback, useRef, useState } from 'react';
import { View, Text, SectionList, ActivityIndicator, KeyboardAvoidingView, Platform, type LayoutChangeEvent } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeepAwake } from 'expo-keep-awake';
import type { Item } from '../constants/constants';
import { useAppTheme } from '../constants/ThemeContext';
import { APP_STRINGS } from '../constants/strings';
import { useAuthAndDataLoading } from '../hooks/useAuthAndDataLoading';
import { useShoppingMode } from '../hooks/useShoppingMode';
import { useItemEntry } from '../hooks/useItemEntry';
import { useUndo } from '../hooks/useUndo';
import { useKeyboardVisible } from '../hooks/useKeyboardVisible';
import { Snackbar, Fab, Watermark } from '../components/common';
import { EntryBar } from '../components/home/EntryBar';
import { SuggestionChips } from '../components/home/SuggestionChips';
import { GroupHeader } from '../components/home/GroupHeader';
import { ShoppingRow } from '../components/shopping/ShoppingRow';
import { ShoppingTopBar } from '../components/shopping/ShoppingTopBar';
import { CartHeader } from '../components/shopping/CartHeader';
import { FlyToCart, type Flight, type Point } from '../components/shopping/FlyToCart';
import { CelebrationOverlay } from '../components/shopping/CelebrationOverlay';
import type { Celebration } from '../utils/celebration';
import { CategoryPickerSheet } from '../components/sheets/CategoryPickerSheet';
import { PasteListSheet } from '../components/sheets/PasteListSheet';
import { MenuSheet, type MenuEntry } from '../components/sheets/MenuSheet';
import { NotPurchasedSheet } from '../components/sheets/NotPurchasedSheet';
import { SummarySheet } from '../components/sheets/SummarySheet';
import { SaveListSheet } from '../components/sheets/SaveListSheet';
import { ShoppingItemSheet } from '../components/sheets/ShoppingItemSheet';
import { CART_SECTION_KEY, type ShoppingSection } from '../utils/shoppingSession';

/** Itens adicionados na barra durante a compra entram como extras (com estrela). */
const EXTRA_ITEM: Partial<Item> = { isTemp: true };

/** Modo compras (RF06). */
export default function ConfirmacaoScreen() {
  useKeepAwake(); // Mantém a tela ligada enquanto a compra estiver aberta
  const router = useRouter();
  const params = useLocalSearchParams<{ sortBy?: 'none' | 'alphabetical' }>();
  const [sortBy, setSortBy] = useState<'none' | 'alphabetical'>(params.sortBy === 'alphabetical' ? 'alphabetical' : 'none');
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [isNotFoundVisible, setIsNotFoundVisible] = useState(false);
  const [footerHeight, setFooterHeight] = useState(0);
  const [cartPosition, setCartPosition] = useState<Point | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [bumpKey, setBumpKey] = useState(0);
  const [celebration, setCelebration] = useState<{ data: Celebration; seed: number } | null>(null);
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const { settings } = useAuthAndDataLoading();
  const isDark = settings.theme === 'dark';

  const undo = useUndo();
  const keyboardVisible = useKeyboardVisible();
  const shopping = useShoppingMode({ sortBy, undo });
  const { checkout, toggleItem } = shopping;

  // A barra vê todos os itens da compra: repetir um item da lista soma nele em vez de criar um extra duplicado.
  const entry = useItemEntry({ items: shopping.shoppingItems, setItems: shopping.setShoppingItems, undo, newItemExtra: EXTRA_ITEM });

  /** Volta para a lista. A compra fica salva no aparelho (RF06). */
  const exit = useCallback(() => {
    if (router.canGoBack()) router.back(); else router.replace('/');
  }, [router]);

  /** Marcar um item: ele voa do ponto tocado até o carrinho do topo. Desmarcar não anima. */
  const handleToggle = useCallback((item: Item, from?: Point) => {
    if (item.status !== 'confirmed' && from) setFlights(prev => [...prev, { id: Date.now() + Math.round(from.y), from }]);
    toggleItem(item);
  }, [toggleItem]);

  const handleArrive = useCallback((id: number) => {
    setFlights(prev => prev.filter(f => f.id !== id));
    setBumpKey(k => k + 1);
  }, []);

  /** Saída depois da comemoração: só uma vez, mesmo com toque e tempo esgotado juntos. */
  const leaving = useRef(false);
  const leaveAfterCelebration = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    exit();
  }, [exit]);

  /** Finaliza: confete e cartão de conquista; depois volta para a lista. */
  const handleFinish = async () => {
    const data = await checkout.finish();
    if (data) setCelebration({ data, seed: Date.now() });
  };

  const menuEntries: MenuEntry[] = [
    { key: 'sort-category', icon: 'category', label: APP_STRINGS.menu.sortByCategory, checked: sortBy === 'none', onPress: () => setSortBy('none') },
    { key: 'sort-az', icon: 'sort-by-alpha', label: APP_STRINGS.menu.sortAlphabetical, checked: sortBy === 'alphabetical', onPress: () => setSortBy('alphabetical') },
    { key: 'restart', icon: 'restart-alt', label: APP_STRINGS.shopping.restart, destructive: true, disabled: shopping.progress.resolved === 0 && shopping.extras.length === 0, onPress: shopping.restart },
  ];

  if (shopping.loading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: theme.background }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ShoppingTopBar
        progress={shopping.progress}
        onExit={exit}
        onShowNotFound={() => setIsNotFoundVisible(true)}
        onMenu={() => setIsMenuVisible(true)}
        onCartPosition={setCartPosition}
        bumpKey={bumpKey}
      />

      <View style={{ flex: 1 }}>
        <SectionList<Item, ShoppingSection>
          sections={shopping.sections}
          keyExtractor={item => item.id}
          renderSectionHeader={({ section }) => (
            section.grupo === null ? (
              <CartHeader count={section.count} collapsed={section.collapsed} onToggle={() => shopping.toggleGroup(CART_SECTION_KEY)} />
            ) : (
              <GroupHeader grupo={section.grupo} count={section.count} collapsed={section.collapsed} onToggle={shopping.toggleGroup} />
            )
          )}
          renderItem={({ item }) => (
            <ShoppingRow
              item={item}
              onToggle={handleToggle}
              onOpenDetails={shopping.openDetails}
              onNotFound={shopping.markNotFound}
              onDeleteExtra={shopping.deleteExtra}
            />
          )}
          stickySectionHeadersEnabled
          ListEmptyComponent={
            shopping.shoppingItems.length === 0 ? (
              <Text style={{ textAlign: 'center', marginTop: 40, paddingHorizontal: 24, fontSize: 16, color: theme.subtitle }}>
                {APP_STRINGS.shopping.emptyList}
              </Text>
            ) : undefined
          }
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingBottom: 88 }}
          style={{ flex: 1 }}
        />
        <Watermark />
      </View>

      {/* Rodapé: aviso, chips e barra de entrada para itens extras (RF01). */}
      <View
        onLayout={(e: LayoutChangeEvent) => setFooterHeight(e.nativeEvent.layout.height)}
        style={{ paddingHorizontal: 12, paddingTop: 4, paddingBottom: keyboardVisible ? 8 : 12 + insets.bottom, backgroundColor: theme.background }}
      >
        <Snackbar snackbar={undo.snackbar} style={{ marginBottom: 6 }} />
        <SuggestionChips suggestions={entry.suggestions} onSelect={entry.selectSuggestion} />
        <EntryBar
          value={entry.input}
          onChangeText={entry.setInput}
          onSubmit={entry.submit}
          canSubmit={entry.canSubmit}
          isDark={isDark}
          placeholder={APP_STRINGS.shopping.entryPlaceholder}
          onFocus={() => entry.setFocused(true)}
          onBlur={() => entry.setFocused(false)}
        />
      </View>

      <Fab
        icon="done-all"
        accessibilityLabel={APP_STRINGS.buttons.finish}
        onPress={checkout.openSummary}
        visible={!keyboardVisible}
        disabled={shopping.shoppingItems.length === 0}
        pulse={shopping.progress.allResolved}
        bottom={footerHeight + 12}
      />

      <FlyToCart flights={flights} to={cartPosition} onArrive={handleArrive} />

      <CategoryPickerSheet {...entry.categorySheet} />

      <PasteListSheet {...entry.pasteSheet} />

      <ShoppingItemSheet
        item={shopping.detailsItem}
        onClose={shopping.closeDetails}
        onIncrement={shopping.increment}
        onDecrement={shopping.decrement}
        onSetQuantity={shopping.setQuantity}
        onNotFound={shopping.markNotFound}
        onDelete={shopping.deleteExtra}
      />

      <MenuSheet visible={isMenuVisible} onClose={() => setIsMenuVisible(false)} entries={menuEntries} />

      <NotPurchasedSheet
        visible={isNotFoundVisible}
        items={shopping.notFoundItems}
        onClose={() => setIsNotFoundVisible(false)}
        onRestore={shopping.restoreItem}
      />

      <SummarySheet
        visible={checkout.isSummaryVisible}
        summary={checkout.summary}
        onClose={checkout.closeSummary}
        onSavePurchase={checkout.openSavePurchase}
        purchaseSaved={checkout.purchaseSaved}
        onSaveQuickList={checkout.generateQuickList}
        quickListGenerated={checkout.quickListGenerated}
        onFinish={handleFinish}
      />

      <SaveListSheet
        visible={checkout.isSavePurchaseVisible}
        title={APP_STRINGS.sheets.savePurchase}
        description={APP_STRINGS.shopping.savePurchaseDescription}
        name={checkout.purchaseName}
        onChangeName={checkout.setPurchaseName}
        onSave={checkout.savePurchase}
        onClose={checkout.closeSavePurchase}
        isDark={isDark}
        headerIcon="arrow-back"
      />
      {celebration && <CelebrationOverlay celebration={celebration.data} seed={celebration.seed} onDone={leaveAfterCelebration} />}
    </KeyboardAvoidingView>
  );
}
