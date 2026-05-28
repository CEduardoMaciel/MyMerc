import React, { useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Platform, UIManager, ActivityIndicator, KeyboardAvoidingView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { MaterialIcons } from '@expo/vector-icons';
import { useKeepAwake } from 'expo-keep-awake';
import { createStyles } from './(tabs)/style';
import { Logo } from '../components/logo';
import { USER_CRED_KEY, getActiveListKey } from './utils';
import { SummaryModal } from '../components/modals/SummaryModal';
import { NotPurchasedModal } from '../components/modals/NotPurchasedModal'; 
import { GroupSelectionModal } from '../components/modals/GroupSelectionModal';
import { EditQuantityModal, SavePurchaseModal, ExtraItemModal } from '../components/modals/CheckoutModals';
import { ConfirmationListRow } from '../components/ConfirmationListRow';
import { useConfirmationLogic } from '../hooks/useConfirmationLogic';
import { useAuthAndDataLoading } from '../hooks/useAuthAndDataLoading';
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
  } = useConfirmationLogic({ sortBy, router });

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }]}>
        <View style={{ marginBottom: 20 }}>
          <Logo />
        </View>
        <ActivityIndicator size="large" color={theme.accent} />
        <Text style={{ 
          marginTop: 15, 
          color: theme.title, 
          fontWeight: '900', 
          fontSize: 16,
          textTransform: 'uppercase'
        }}>
          Organizando Carrinho...
        </Text>
      </View>
    );
  }

  const anyExpanded = Object.values(expandedGroups).some(v => v);

  const totalActiveItems = useMemo(() => {
    const activeInList = shoppingList.filter(i => i.status !== 'not_purchased').length;
    const activeInTemp = tempItems.filter(i => i.status !== 'not_purchased').length;
    return activeInList + activeInTemp;
  }, [shoppingList, tempItems]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
    <View style={styles.container}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingTop: 10 }}>
        <Logo />
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {sortedNotPurchasedItems.length > 0 && (
            <TouchableOpacity 
              onPress={() => setShowNotPurchasedModal(true)}
              style={{ position: 'relative', padding: 5, marginRight: 5 }}
            >
              <MaterialIcons name="shopping-basket" size={32} color={theme.orange} />
              <View style={{
                position: 'absolute', top: 0, right: 0,
                backgroundColor: theme.cancelBtn, borderRadius: 10,
                minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center',
                paddingHorizontal: 4, borderWidth: 2, borderColor: '#fff'
              }}>
                <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>{sortedNotPurchasedItems.length}</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, marginBottom: 5 }}>
        <Text style={[styles.title, { marginBottom: 0, fontSize: 24, letterSpacing: -1 }]}>
          Itens para Compra ({totalActiveItems})
        </Text>
        
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity 
            onPress={() => setIsTempAddModalVisible(true)} 
            style={{ 
              padding: 8,
              backgroundColor: theme.title, 
              borderRadius: 12,
              elevation: 4,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.23,
              shadowRadius: 2.62,
            }}
          >
            <MaterialIcons 
              name="add-shopping-cart" 
              size={24}
              color={theme.addBtnText}
            />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => toggleAllGroups(!anyExpanded)} 
            style={{ padding: 6, backgroundColor: theme.headerBg, borderRadius: 10 }}
          >
            <MaterialIcons 
              name={anyExpanded ? "unfold-less" : "unfold-more"} 
              size={24} 
              color={theme.title} 
            />
          </TouchableOpacity>
        </View>
      </View>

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

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 20, paddingBottom: 20 }}>
        <TouchableOpacity style={[styles.addBtn, { flex: 1, backgroundColor: theme.cancelBtn }]} onPress={handleCancelShopping}>
          <Text style={styles.addBtnText}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.addBtn, { flex: 1, backgroundColor: theme.accent }]} onPress={handleFinishShopping}>
          <Text style={styles.addBtnText}>Finalizar</Text>
        </TouchableOpacity>
      </View>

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
        onGoHome={async () => { 
          const creds = await SecureStore.getItemAsync(USER_CRED_KEY);
          const user = creds ? JSON.parse(creds).u : 'admin';
          const activeKey = getActiveListKey(user);
          await SecureStore.deleteItemAsync(activeKey); 
          setItems([]); // Limpa o estado global para que a tela inicial abra sem itens
          setShowSummaryModal(false); 
          router.replace('/'); 
        }}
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