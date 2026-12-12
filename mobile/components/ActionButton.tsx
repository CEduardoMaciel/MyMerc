import React from 'react';
import { TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { withAlpha } from '../utils/color';

interface ActionButtonProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
  onPress: () => void;
  size?: number;
  accessibilityLabel?: string;
}

/** Ação rápida em linhas de lista: círculo 36x36 com fundo tonal (tom claro da cor). */
export const ActionButton: React.FC<ActionButtonProps> = ({ icon, color, onPress, size = 20, accessibilityLabel }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.6}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    style={{
      backgroundColor: withAlpha(color, 0.14),
      width: 36, height: 36, borderRadius: 18,
      justifyContent: 'center', alignItems: 'center', marginLeft: 8
    }}
  >
    <MaterialIcons name={icon} size={size} color={color} />
  </TouchableOpacity>
);
