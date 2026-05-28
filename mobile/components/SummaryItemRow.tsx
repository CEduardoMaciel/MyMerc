import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Item, AppTheme } from '../constants/constants';
import { formatDecimal } from '../app/utils';

interface SummaryItemRowProps {
  item: Item;
  theme: AppTheme;
}

export const SummaryItemRow = ({ item, theme }: SummaryItemRowProps) => (
  <View style={[styles.listItem, { borderBottomColor: theme.cardBorder }]}>
    <View style={{ flex: 1 }}>
      <Text style={{ color: theme.text, fontSize: 16 }}>{item.name}</Text>
    </View>
    <Text style={{ color: theme.subtitle, fontSize: 14, fontWeight: 'bold' }}>
      Qtd: {formatDecimal(item.quantidade)}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  listItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1 },
});