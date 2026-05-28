import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { formatDecimal } from '../app/utils';
import { Item, AppTheme } from '../constants/constants';

interface HomeShoppingItemRowProps {
  item: Item;
  theme: AppTheme;
  styles: any;
  onEdit: (item: Item) => void;
  onDelete: (item: Item) => void;
}

export const HomeShoppingItemRow = ({ item, theme, styles, onEdit, onDelete }: HomeShoppingItemRowProps) => {
  return (
    <View style={styles.itemContainer}>
      <View style={styles.itemContent}>
        <View>
          <Text style={styles.itemText}>{item.name}</Text>
          <View style={{ marginTop: 4 }}>
            <Text style={[styles.itemText, { fontSize: 14, color: theme.subtitle, fontWeight: 'bold' }]}>
              Qtd: {formatDecimal(item.quantidade)}
            </Text>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 5 }}>
        <TouchableOpacity onPress={() => onEdit(item)} style={{ padding: 5, borderRadius: 5 }}>
          <MaterialIcons name="edit" size={24} color={theme.buttonBlue} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onDelete(item)} style={{ padding: 5, borderRadius: 5 }}>
          <MaterialIcons name="delete-outline" size={24} color={theme.cancelBtn} />
        </TouchableOpacity>
      </View>
    </View>
  );
};