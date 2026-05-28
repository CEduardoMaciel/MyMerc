import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ConfirmationOverlay } from './ConfirmationOverlay';
import { ActionButton } from './ActionButton';
import { groupIcons, Item, ConfirmationListRow as RowType, AppTheme } from '../constants/constants';
import { formatDecimal } from '../app/utils';

interface Props {
  row: RowType;
  theme: AppTheme;
  styles: any;
  isDark: boolean;
  onToggleGroup: (grupo: string) => void;
  onConfirm: (id: string) => void;
  onCancelConfirm: (id: string) => void;
  onEdit: (item: Item) => void;
  onMoveToNotPurchased: (item: Item) => void;
  onDeleteTemp: (id: string) => void;
}

export const ConfirmationListRow = ({ 
  row, theme, styles, isDark, onToggleGroup, onConfirm, onCancelConfirm, onEdit, onMoveToNotPurchased, onDeleteTemp 
}: Props) => {
  if (row.type === 'header') {
    return (
      <TouchableOpacity onPress={() => onToggleGroup(row.grupo)} style={[styles.headerGroup, { marginTop: 12 }]}>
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
  }

  const item = row.item;
  const isConfirmed = item.status === 'confirmed' || item.isConfirming;

  return (
    <View style={[
      styles.itemContainer,
      isConfirmed ? { backgroundColor: isDark ? '#1B3C24' : '#d4edda', borderColor: isDark ? '#2E7D32' : '#c3e6cb' } : { backgroundColor: theme.surface, borderColor: theme.cardBorder },
      { padding: 8, marginBottom: 6, borderLeftWidth: 0 }
    ]}>
      <ConfirmationOverlay isConfirmed={item.status === 'confirmed'} isConfirming={item.isConfirming} />
      <View style={styles.itemContent}>
        <View style={{ flex: 1 }}>
          <Text style={[
            styles.itemText,
            { fontSize: 15 },
            isConfirmed ? { color: isDark ? theme.accent : '#155724', fontWeight: item.status === 'confirmed' ? 'bold' : 'normal' } : { color: theme.text }
          ]}>
            {item.isTemp && <MaterialIcons name="star-outline" size={14} color="#FF9800" />} {item.name}
          </Text>
          <Text style={[
            styles.itemText,
            { fontSize: 13, color: theme.subtitle, fontWeight: 'bold' },
            isConfirmed && { color: isDark ? theme.accent : '#155724' }
          ]}>Qtd: {formatDecimal(item.quantidade)}</Text>
        </View>
        <View style={{ flexDirection: 'row' }}>
          {isConfirmed ? (
            <ActionButton icon="remove" color={theme.cancelBtn} onPress={() => onCancelConfirm(item.id)} size={22} />
          ) : (
            <>
              <ActionButton icon="check" color={theme.accent} onPress={() => onConfirm(item.id)} size={22} />
              <ActionButton icon="edit" color={theme.buttonBlue} onPress={() => onEdit(item)} size={18} />
              {item.isTemp ? (
                <ActionButton icon="delete" color={theme.cancelBtn} onPress={() => onDeleteTemp(item.id)} size={18} />
              ) : (
                <ActionButton icon="warning" color={theme.orange} onPress={() => onMoveToNotPurchased(item)} size={18} />
              )}
            </>
          )}
        </View>
      </View>
    </View>
  );
};