import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Item, AppTheme } from '../constants/constants';

interface SavedListItemRowProps {
  item: { name: string; items: Item[] };
  theme: AppTheme;
  onOpenPreview: (list: { name: string; items: Item[] }) => void;
  onDeleteList: (listName: string) => void;
}

export const SavedListItemRow = ({ item, theme, onOpenPreview, onDeleteList }: SavedListItemRowProps) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10 }}> 
    <TouchableOpacity
      onPress={() => onOpenPreview(item)}
      style={{ flex: 1, backgroundColor: theme.headerBg, padding: 15, borderRadius: 10, borderWidth: 1, borderColor: theme.headerBorder, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
    >
      <Text style={{ fontSize: 16, color: theme.text, fontWeight: 'bold' }}>{item.name}</Text>
      <Text style={{ fontSize: 12, color: theme.subtitle }}>{item.items.length} itens</Text>
    </TouchableOpacity>
    <TouchableOpacity
      onPress={() => onDeleteList(item.name)}
      style={{ padding: 10 }}
    >
      <MaterialIcons name="delete-outline" size={24} color={theme.cancelBtn} />
    </TouchableOpacity>
  </View>
);