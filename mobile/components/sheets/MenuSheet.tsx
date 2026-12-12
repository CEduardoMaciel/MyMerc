import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAppTheme } from '../../constants/ThemeContext';
import { BottomSheet } from '../common/BottomSheet';

export interface MenuEntry {
  key: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  onPress: () => void;
  /** Mostra um ✓ à direita (opção ativa). */
  checked?: boolean;
  destructive?: boolean;
  disabled?: boolean;
}

interface MenuSheetProps {
  visible: boolean;
  onClose: () => void;
  entries: MenuEntry[];
}

/**
 * Menu ⋯ em painel inferior (RF04). Aqui cada ação tem ícone e nome: é um menu, e o texto é necessário.
 * Tocar numa ação fecha o painel antes de executá-la.
 */
export const MenuSheet: React.FC<MenuSheetProps> = ({ visible, onClose, entries }) => {
  const theme = useAppTheme();
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View>
        {entries.map(entry => {
          const color = entry.destructive ? theme.cancelBtn : theme.text;
          return (
            <TouchableOpacity
              key={entry.key}
              onPress={() => { onClose(); entry.onPress(); }}
              disabled={entry.disabled}
              accessibilityRole="menuitem"
              accessibilityState={{ disabled: !!entry.disabled, checked: entry.checked }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 52, paddingHorizontal: 4, opacity: entry.disabled ? 0.35 : 1 }}
            >
              <MaterialIcons name={entry.icon} size={24} color={entry.destructive ? theme.cancelBtn : theme.logo} />
              <Text style={{ flex: 1, fontSize: 16, color }}>{entry.label}</Text>
              {entry.checked && <MaterialIcons name="check" size={22} color={theme.accent} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </BottomSheet>
  );
};
