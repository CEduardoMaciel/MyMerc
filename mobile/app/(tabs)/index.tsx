﻿﻿﻿﻿﻿import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator, Alert, Modal, type TextInputInstance } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Logo } from '@/components/logo';
import SplashScreen from '../SplashScreen';
import { formatDecimal } from '../utils';
import { groupIcons, QuickList, Item } from '../../constants/constants';
import { useAuthAndDataLoading } from '../../hooks/useAuthAndDataLoading';
import { useShoppingList } from '../../hooks/useShoppingList';
import { useSavedLists } from '../../hooks/useSavedLists';
import { ItemEditModal } from '../../components/modals/ItemEditModal';
import { SaveListModal } from '../../components/modals/SaveListModal';
import { SavedListsModal } from '../../components/modals/SavedListsModal';
import { PreviewSavedListModal } from '../../components/modals/PreviewSavedListModal';
import { GroupSelectionModal } from '../../components/modals/GroupSelectionModal';
import { QuickListsModal } from '../../components/modals/QuickListsModal';
import { HomeShoppingItemRow } from '../../components/HomeShoppingItemRow';
import { createStyles } from './style';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { IconButton } from '../../components/common';

export default function HomeScreen() {
  const [sortBy, setSortBy] = useState<'none' | 'alphabetical'>('none');
  const [isQuickListsModalVisible, setIsQuickListsModalVisible] = useState(false);
  const quantidadeInputRef = useRef<TextInputInstance>(null);
  const [previewQuickList, setPreviewQuickList] = useState<QuickList | null>(null);
  const [showQuickListPromptOnLogin, setShowQuickListPromptOnLogin] = useState(false); // Novo estado
  const router = useRouter();
  const insets = useSafeAreaInsets(); // Reserva espaço para a barra de navegação do Android
  const initialCheckDone = useRef(false);
  const inputRef = useRef<TextInputInstance>(null);

  const {
    isLoggedIn, isAuthLoading, userName, isUserContextLoaded,
    handleLoginSuccess, handleLogout, items, setItems,
    savedPurchases, setSavedPurchases,
    quickLists, handleDeleteQuickList, settings
  } = useAuthAndDataLoading();

  const {
    input, setInput, quantidade, setQuantidade, showSuggestions, setShowSuggestions,
    pendingItemName, setPendingItemName, pendingItemQuantity, setPendingItemQuantity,
    isGroupModalVisible, setIsGroupModalVisible,
    editingItem, setEditingItem, editQuantity, setEditQuantity,
    isEditModalVisible, setIsEditModalVisible,
    filteredSuggestions, handleAddItem, finalizeAddItem, handleDeleteItem,
    openEditModal, handleSaveEdit, handleDeleteAll, handleLoadQuickListItems,
    displayList, toggleGroup, totalItems, setExpandedGroups
  } = useShoppingList({ items, setItems, inputRef, quantidadeInputRef, sortBy });

  const {
    isSavedListsModalVisible, setIsSavedListsModalVisible, isSaveModalVisible, setIsSaveModalVisible,
    saveName, setSaveName, isPreviewModalVisible, setIsPreviewModalVisible,
    previewData, handleSaveCurrentList, handleLoadSavedList, handleOpenPreview, handleDeleteSavedList
  } = useSavedLists({ 
    items, 
    setItems, 
    savedPurchases, 
    setSavedPurchases, 
    userName 
  });

  const theme = useAppTheme();
  const styles = createStyles(theme);
  const isDark = settings.theme === 'dark';

  // Handler modificado para ser chamado pelo SplashScreen
  const handleLoginSuccessAndPromptCheck = async () => {
    await handleLoginSuccess();
    setShowQuickListPromptOnLogin(true); // Ativa o flag para exibir o prompt após o login
  };

  useEffect(() => {
    // Este useEffect agora depende de 'showQuickListPromptOnLogin'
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
    router.push({
      pathname: '/confirmacao',
      params: { sortBy }
    });
  };
  
  const handleSortChange = () => {
    setSortBy(prev => prev === 'alphabetical' ? 'none' : 'alphabetical');
  };

  if (isAuthLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Logo />
        <ActivityIndicator size="large" color="#4CAF50" style={{ marginTop: 20 }} />
      </View>
    );
  }

  if (!isLoggedIn) {
    return <SplashScreen onFinish={handleLoginSuccessAndPromptCheck} />; // Usa o novo handler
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
      // A lógica de processamento de itens agora fica no hook useShoppingList
      handleLoadQuickListItems(item.items);
      setExpandedGroups({});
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

  return (
    <View style={[styles.container, { paddingBottom: 16 + insets.bottom }]}>
      <View style={{ alignSelf: 'flex-start', marginBottom: 10, marginLeft: -10 }}>
        <Logo />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: '900', color: theme.title }}>
          Perfil {userName}
        </Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <IconButton
            icon="list-alt"
            badge={savedPurchases.length}
            accessibilityLabel={APP_STRINGS.buttons.savedLists}
            onPress={() => setIsSavedListsModalVisible(true)}
          />
          {quickLists.length > 0 && (
            <IconButton
              icon="flash-on"
              color={theme.orange}
              badge={quickLists.length}
              accessibilityLabel={APP_STRINGS.buttons.quickLists}
              onPress={() => setIsQuickListsModalVisible(true)}
            />
          )}
          <IconButton
            icon="logout"
            variant="ghost"
            color={theme.subtitle}
            accessibilityLabel={APP_STRINGS.buttons.logout}
            onPress={handleLogout}
          />
        </View>
      </View>

      <View style={{ marginBottom: 20 }}>
        <Text style={{ color: theme.subtitle, marginBottom: 8 }}>O que vamos comprar hoje?</Text>
      <View style={{ zIndex: 10 }}>
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder="Nome do item"
          value={input}
          placeholderTextColor={isDark ? '#858585' : '#999'}
          onChangeText={(value) => {
            setInput(value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
        />
        {showSuggestions && filteredSuggestions.length > 0 && (
          <View style={styles.suggestionBox}>
            {filteredSuggestions.map(({ item }) => (
              <TouchableOpacity
                key={item}
                style={styles.suggestionItem}
                onPress={() => {
                  setInput(item);
                  setShowSuggestions(false);
                  quantidadeInputRef.current?.focus(); // Foca na quantidade após selecionar a sugestão
                }}>
                <Text style={{ color: theme.text }}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <TextInput
            ref={quantidadeInputRef}
            style={[styles.quantidadeText, { width: 110 }]}
            placeholder="Quantidade"
            value={quantidade}
            placeholderTextColor={isDark ? '#858585' : '#999'}
            onChangeText={setQuantidade}
            onFocus={() => setShowSuggestions(false)} // Esconde sugestões ao focar na quantidade
            keyboardType="numeric"
          />
          <IconButton
            icon="add"
            variant="filled"
            size="lg"
            color={theme.accent}
            accessibilityLabel={APP_STRINGS.buttons.add}
            onPress={handleAddItem}
            style={{ marginBottom: 12 }}
          />
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, marginBottom: 10 }}>
        <Text style={[styles.title, { marginBottom: 0, fontSize: 24, letterSpacing: -1 }]}>
          Sua lista ({totalItems})
        </Text>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <IconButton
            icon="sort"
            variant={sortBy === 'alphabetical' ? 'tonal' : 'ghost'}
            color={sortBy === 'alphabetical' ? theme.accent : theme.subtitle}
            accessibilityLabel={APP_STRINGS.buttons.sort}
            onPress={handleSortChange}
          />
          <IconButton
            icon="delete-sweep"
            variant="ghost"
            color={theme.cancelBtn}
            accessibilityLabel={APP_STRINGS.buttons.clearList}
            onPress={handleDeleteAll}
            disabled={items.length === 0}
          />
        </View>
      </View>

      <FlatList
        data={displayList}
        keyExtractor={(row) => row.id}
        renderItem={({ item: row }) => {
          if (row.type === 'header') {
            return (
              <TouchableOpacity onPress={() => toggleGroup(row.grupo)} style={styles.headerGroup}>
                <MaterialIcons name={groupIcons[row.grupo]} size={18} color={theme.title} />
                <Text style={styles.headerGroupText}>
                  {row.grupo} ({row.count})
                </Text>
                <MaterialIcons
                  name={row.isExpanded ? "keyboard-arrow-up" : "keyboard-arrow-down"}
                  size={24}
                  color={theme.title}
                  style={{ marginLeft: 'auto' }}
                />
              </TouchableOpacity>
            );
          } else {
            return <HomeShoppingItemRow item={row.item} theme={theme} styles={styles} onEdit={openEditModal} onDelete={handleDeleteItem} />;
          }
        }}
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: theme.subtitle, marginTop: 10 }}>Nenhum item salvo.</Text>}
        style={styles.list}
      />

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, paddingBottom: 10 }}>
        <IconButton
          icon="bookmark-add"
          color={theme.orange}
          accessibilityLabel={APP_STRINGS.buttons.saveList}
          onPress={() => setIsSaveModalVisible(true)}
          disabled={items.length === 0}
        />
        <IconButton
          icon="shopping-cart-checkout"
          variant="filled"
          size="lg"
          accessibilityLabel={APP_STRINGS.buttons.confirm}
          onPress={handleConfirm}
          disabled={items.length === 0}
        />
      </View>

      <ItemEditModal
        visible={isEditModalVisible}
        editingItem={editingItem}
        editQuantity={editQuantity}
        setEditQuantity={setEditQuantity}
        onSave={handleSaveEdit}
        onCancel={() => setIsEditModalVisible(false)}
      />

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

      <GroupSelectionModal
        visible={isGroupModalVisible}
        pendingItemName={pendingItemName}
        onSelectGroup={finalizeAddItem}
        onCancel={() => {
          setIsGroupModalVisible(false);
          setPendingItemName('');
          setPendingItemQuantity('');
        }}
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
    </View>
  );
}
