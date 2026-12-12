import { useSafeAreaInsets } from 'react-native-safe-area-context';
import React, { useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Platform, UIManager, KeyboardAvoidingView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { createStyles } from './(tabs)/style';
import { USER_CRED_KEY, getActiveListKey } from './utils';
import { 
  Logo,
  SummaryModal, 
  NotPurchasedModal, 
  GroupSelectionModal, 
  EditQuantityModal, 
  SavePurchaseModal, 
  ExtraItemModal, 
  ConfirmationListRow, 
  ConfirmationLoading, 
  ConfirmationTopBar, 
  ConfirmationListHeader, 
  ConfirmationFooter 
} from '../components';
import { useConfirmationLogic, useAuthAndDataLoading } from '../hooks';
import { useAppTheme } from '../constants/ThemeContext';

// Habilita animações de layout no Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}


export default function ConfirmacaoScreen() {
  useKeepAwake(); // Mantém a tela ligada enquanto esta tela estiver aberta
  const router = useRouter();
  const { sortBy } = useLocalSearchParams<{ sortBy: 'none' | 'alphabetical' }>();
  const { settings, setItems } = useAuthAndDataLoading();
  const theme = useAppTheme();
  const styles = createStyles(theme);
  const isDark = settings.theme === 'dark';

  const {
    shoppingList,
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
    setPendingTempItemName,
    pendingTempItemQuantity,
    setPendingTempItemQuantity,
    filteredTempSuggestions,
    handleMoveBack,
    openEditModal,
    saveEdit,
    handleSavePurchase,
    handleFinishShopping,
    handleAddNewTempItem,
    finalizeAddNewTempItem,
    handleDeleteTempItem,
    handleCancelShopping,
    handleSaveQuickList,
    normalizeString,
    handleResetAndGoHome,
  } = useConfirmationLogic({ sortBy, router });

  const insets = useSafeAreaInsets(); // Reserva espaço para a barra de navegação do Android

  const totalActiveItems = useMemo(() => {
    const activeInList = shoppingList.filter(i => i.status !== 'not_purchased').length;
    const activeInTemp = tempItems.filter(i => i.status !== 'not_purchased').length;
    return activeInList + activeInTemp;
  }, [shoppingList, tempItems]);

  if (loading) {
    return <ConfirmationLoading theme={theme} message={typeof loading === 'string' ? loading : undefined} />;
  }

  const anyExpanded = Object.values(expandedGroups).some(v => v);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
    <View style={[styles.container, { paddingBottom: 16 + insets.bottom }]}>
      <ConfirmationTopBar 
        theme={theme} 
        notPurchasedCount={sortedNotPurchasedItems.length} 
        onShowNotPurchased={() => setShowNotPurchasedModal(true)} 
      />

      <ConfirmationListHeader 
        theme={theme} styles={styles} anyExpanded={anyExpanded}
        totalActiveItems={totalActiveItems} onAddTemp={() => setIsTempAddModalVisible(true)}
        onToggleAll={toggleAllGroups}
      />

      <FlatList
        data={displayList}
        keyExtractor={(row) => row.id}
        renderItem={({ item: row }) => (
          <ConfirmationListRow 
            row={row} theme={theme} styles={styles} isDark={isDark}
            onToggleGroup={toggleGroup} onConfirm={handleConfirmItem}
            onCancelConfirm={handleCancelConfirm} onEdit={openEditModal}
            onMoveToNotPurchased={handleMoveToNotPurchased} onDeleteTemp={handleDeleteTempItem}
          />
        )}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginVertical: 10, color: theme.subtitle }}>Nenhum item pendente.</Text>}
      />

      <ConfirmationFooter 
        theme={theme} 
        onCancel={handleCancelShopping} 
        onFinish={handleFinishShopping} 
      />

      <ExtraItemModal 
        visible={isTempAddModalVisible} input={tempInput} quantity={tempQuantidade}
        onClose={() => { setIsTempAddModalVisible(false); setTempInput(''); setTempQuantidade(''); }}
        onAdd={handleAddNewTempItem}
        onChangeInput={(val) => { setTempInput(val); setShowTempSuggestions(true); }}
        onChangeQuantity={setTempQuantidade}
        showSuggestions={showTempSuggestions}
        suggestions={filteredTempSuggestions}
        onSelectSuggestion={(item) => { setTempInput(item); setShowTempSuggestions(false); }}
        onBlurInput={() => setShowTempSuggestions(false)}
      />

      <EditQuantityModal 
        visible={modalVisible} item={editingItem} quantity={newQuantity}
        onClose={() => setModalVisible(false)} onSave={saveEdit}
        onChangeQuantity={setNewQuantity}
      />

      <SavePurchaseModal 
        visible={isSaveModalVisible} name={saveName}
        onClose={() => { setIsSaveModalVisible(false); setShowSummaryModal(true); }}
        onSave={handleSavePurchase} onChangeName={setSaveName}
      />

      <SummaryModal
        visible={showSummaryModal}
        summary={summaryData}
        onClose={() => setShowSummaryModal(false)}
        onSaveQuickList={handleSaveQuickList}
        onGoHome={handleResetAndGoHome}
      />

      <NotPurchasedModal
        visible={showNotPurchasedModal}
        items={sortedNotPurchasedItems}
        onClose={() => setShowNotPurchasedModal(false)}
        onRestore={handleMoveBack}
      />

      <GroupSelectionModal
        visible={isTempGroupModalVisible}
        pendingItemName={pendingTempItemName}
        onSelectGroup={finalizeAddNewTempItem}
        onCancel={() => {
          setTempGroupModalVisible(false);
          setPendingTempItemName('');
          setPendingTempItemQuantity('');
        }}
      />
    </View>
    </KeyboardAvoidingView>
  );
}