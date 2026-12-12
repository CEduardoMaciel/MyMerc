import React from 'react';
import { Text, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAppTheme } from '../../constants/ThemeContext';
import { withAlpha } from '../../utils/color';

interface ChipProps {
  label: string;
  onPress: () => void;
  /** Mostra um ✓ (ex.: o item já está na lista). */
  checked?: boolean;
  /** Ícone opcional antes do texto. */
  icon?: keyof typeof MaterialIcons.glyphMap;
  /** Destaca o chip como selecionado. */
  selected?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Etiqueta tocável com texto: sugestões de item, unidades e opções de escolha.
 * Não é um botão de ação: o texto é o próprio conteúdo que se escolhe.
 */
export const Chip: React.FC<ChipProps> = ({ label, onPress, checked, icon, selected, accessibilityLabel, style }) => {
  const theme = useAppTheme();
  const color = selected ? theme.accent : theme.logo;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.6}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected: !!selected, checked: !!checked }}
      hitSlop={4}
      style={[{
        flexDirection: 'row', alignItems: 'center', gap: 4,
        height: 34, paddingHorizontal: 12, borderRadius: 17,
        backgroundColor: withAlpha(color, selected ? 0.22 : 0.12),
        borderWidth: 1, borderColor: selected ? color : 'transparent',
      }, style]}
    >
      {icon && <MaterialIcons name={icon} size={16} color={color} />}
      <Text style={{ flexShrink: 1, color: theme.text, fontSize: 14, fontWeight: selected ? '700' : '500' }} numberOfLines={1}>{label}</Text>
      {checked && <MaterialIcons name="check" size={16} color={theme.accent} />}
    </TouchableOpacity>
  );
};
