import React from 'react';
import { FlatList, View, Text } from 'react-native';
import type { Item } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { formatQuantityWithUnit } from '../../utils/text';

interface ItemPreviewListProps {
  items: Item[];
  emptyText?: string;
}

/** Itens de uma lista, só para leitura: nome e quantidade com unidade. */
export const ItemPreviewList: React.FC<ItemPreviewListProps> = ({ items, emptyText }) => {
  const theme = useAppTheme();
  return (
    <FlatList
      data={items}
      keyExtractor={item => item.id}
      style={{ flex: 1 }}
      renderItem={({ item }) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, borderBottomWidth: 1, borderBottomColor: theme.border, gap: 12 }}>
          <Text style={{ flex: 1, fontSize: 15, color: theme.text }}>{item.isTemp ? '★ ' : ''}{item.name}</Text>
          <Text style={{ fontSize: 15, fontWeight: '700', color: theme.subtitle }}>{formatQuantityWithUnit(item.quantidade, item.unidade)}</Text>
        </View>
      )}
      ListEmptyComponent={emptyText ? <Text style={{ textAlign: 'center', marginTop: 20, color: theme.subtitle }}>{emptyText}</Text> : undefined}
    />
  );
};
