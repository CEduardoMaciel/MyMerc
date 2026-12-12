import React from 'react';
import { View, Text, FlatList } from 'react-native';
import type { Item } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { formatQuantityWithUnit } from '../../utils/text';
import { BottomSheet } from '../common/BottomSheet';
import { IconButton } from '../common/IconButton';

interface NotPurchasedSheetProps {
  visible: boolean;
  items: Item[];
  onRestore: (item: Item) => void;
  onClose: () => void;
}

/** Painel "Não encontrados" do modo compras (RF05/RF06). Cada item pode voltar para a lista. */
export const NotPurchasedSheet: React.FC<NotPurchasedSheetProps> = ({ visible, items, onRestore, onClose }) => {
  const theme = useAppTheme();
  return (
    <BottomSheet visible={visible} onClose={onClose} title={APP_STRINGS.sheets.notPurchased} expandable>
      <FlatList
        data={items}
        keyExtractor={item => item.id}
        style={{ flex: 1 }}
        renderItem={({ item }) => (
          <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56, borderBottomWidth: 1, borderBottomColor: theme.border, gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, color: theme.text }}>{item.isTemp ? '★ ' : ''}{item.name}</Text>
              <Text style={{ fontSize: 13, color: theme.subtitle }}>{formatQuantityWithUnit(item.quantidade, item.unidade)}</Text>
            </View>
            <IconButton
              icon="settings-backup-restore"
              size="sm"
              color={theme.accent}
              accessibilityLabel={APP_STRINGS.shopping.restoreItem(item.name)}
              onPress={() => onRestore(item)}
            />
          </View>
        )}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20, color: theme.subtitle }}>{APP_STRINGS.shopping.noneNotFound}</Text>}
      />
    </BottomSheet>
  );
};
