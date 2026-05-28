import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { formatDecimal } from '../app/utils';
import { Item, AppTheme } from '../constants/constants';

interface NotPurchasedItemRowProps {
  item: Item;
  theme: AppTheme;
  styles: any;
  onRestore: (item: Item) => void;
}

export const NotPurchasedItemRow = ({ item, theme, styles, onRestore }: NotPurchasedItemRowProps) => (
  <View style={[styles.itemContainer, { marginBottom: 10, opacity: 0.9, backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
    <View style={styles.itemContent}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.itemText, { color: theme.text }]}>{item.name}</Text>
        <Text style={{ fontSize: 12, color: theme.subtitle }}>Qtd: {formatDecimal(item.quantidade)}</Text>
      </View>
      <TouchableOpacity
        onPress={() => onRestore(item)}
        style={{ backgroundColor: theme.accent, width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' }}
      >
        <MaterialIcons name="settings-backup-restore" size={24} color="white" />
      </TouchableOpacity>
    </View>
  </View>
);