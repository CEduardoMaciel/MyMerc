import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import type { SavedPurchase } from '../../services/storageService';
import { BottomSheet } from '../common/BottomSheet';
import { IconButton } from '../common/IconButton';
import { ItemPreviewList } from './ItemPreviewList';

interface SavedListsSheetProps {
  visible: boolean;
  savedPurchases: SavedPurchase[];
  onLoad: (list: SavedPurchase) => void;
  onDelete: (list: SavedPurchase) => void;
  onClose: () => void;
}

/**
 * Painel "Listas salvas" (RF05). A prévia de uma lista abre dentro do mesmo painel, com seta de voltar.
 */
export const SavedListsSheet: React.FC<SavedListsSheetProps> = ({ visible, savedPurchases, onLoad, onDelete, onClose }) => {
  const theme = useAppTheme();
  const [preview, setPreview] = useState<SavedPurchase | null>(null);

  const close = () => { setPreview(null); onClose(); };
  const back = () => setPreview(null);

  return (
    <BottomSheet
      visible={visible}
      onClose={close}
      expandable
      title={preview ? preview.name : APP_STRINGS.sheets.savedLists}
      headerIcon={preview ? 'arrow-back' : 'close'}
      onHeaderIconPress={preview ? back : close}
      onBackPress={preview ? back : close}
    >
      {preview ? (
        <View style={{ flex: 1 }}>
          <ItemPreviewList items={preview.items} />
          <IconButton
            icon="playlist-add-check"
            variant="filled"
            size="lg"
            accessibilityLabel={APP_STRINGS.buttons.useList}
            onPress={() => { setPreview(null); onLoad(preview); }}
            style={{ alignSelf: 'flex-end', marginTop: 12 }}
          />
        </View>
      ) : (
        <FlatList
          data={savedPurchases}
          keyExtractor={p => p.name}
          style={{ flex: 1 }}
          renderItem={({ item }) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56, borderBottomWidth: 1, borderBottomColor: theme.border, gap: 8 }}>
              <TouchableOpacity
                style={{ flex: 1, paddingVertical: 12 }}
                onPress={() => setPreview(item)}
                accessibilityRole="button"
                accessibilityLabel={APP_STRINGS.savedLists.open(item.name)}
              >
                <Text style={{ fontSize: 16, fontWeight: '700', color: theme.text }}>{item.name}</Text>
                <Text style={{ fontSize: 13, color: theme.subtitle }}>{APP_STRINGS.savedLists.itemCount(item.items.length)}</Text>
              </TouchableOpacity>
              <IconButton
                icon="delete-outline"
                variant="ghost"
                size="sm"
                color={theme.cancelBtn}
                accessibilityLabel={APP_STRINGS.savedLists.delete(item.name)}
                onPress={() => onDelete(item)}
              />
            </View>
          )}
          ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20, color: theme.subtitle }}>{APP_STRINGS.savedLists.empty}</Text>}
        />
      )}
    </BottomSheet>
  );
};
