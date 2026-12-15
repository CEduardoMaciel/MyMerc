import React from 'react';
import { TouchableOpacity, View, StyleProp, ViewStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAppTheme } from '../../constants/ThemeContext';
import { withAlpha } from '../../utils/color';
import { RollingNumber } from './RollingNumber';

export type IconButtonVariant = 'tonal' | 'filled' | 'ghost';
export type IconButtonSize = 'sm' | 'md' | 'lg';

interface IconButtonProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  onPress: () => void;
  /** Texto lido por leitores de tela. Obrigatório: o botão não tem rótulo visível. */
  accessibilityLabel: string;
  /** Cor base. Padrão: theme.accent no filled, theme.logo nos demais. */
  color?: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  disabled?: boolean;
  /** Número exibido em um selo no canto superior direito (oculto quando 0). */
  badge?: number;
  /** Área de toque além do botão. Menor quando há outros alvos colados nele. */
  hitSlop?: number;
  style?: StyleProp<ViewStyle>;
}

/** Tempo segurando o dedo para abrir uma edição: maior que o padrão (500 ms), para apoiar o dedo antes de rolar não contar. */
export const HOLD_TO_EDIT_MS = 700;

const DIMENSIONS: Record<IconButtonSize, { box: number; icon: number }> = {
  sm: { box: 36, icon: 20 },
  md: { box: 44, icon: 24 },
  lg: { box: 52, icon: 28 },
};

export const IconButton: React.FC<IconButtonProps> = ({
  icon, onPress, accessibilityLabel, color, variant = 'tonal', size = 'md', disabled = false, badge, hitSlop = 8, style,
}) => {
  const theme = useAppTheme();
  const base = color ?? (variant === 'filled' ? theme.accent : theme.logo);
  const { box, icon: iconSize } = DIMENSIONS[size];

  const backgroundColor =
    variant === 'filled' ? base : variant === 'tonal' ? withAlpha(base, 0.14) : 'transparent';
  const iconColor = variant === 'filled' ? '#fff' : base;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.6}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      hitSlop={hitSlop}
      style={[
        { width: box, height: box, borderRadius: box / 2, backgroundColor, justifyContent: 'center', alignItems: 'center' },
        disabled && { opacity: 0.35 },
        style,
      ]}
    >
      <MaterialIcons name={icon} size={iconSize} color={iconColor} />
      {!!badge && badge > 0 && (
        <View style={{
          position: 'absolute', top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 9,
          paddingHorizontal: 4, backgroundColor: theme.cancelBtn, justifyContent: 'center', alignItems: 'center',
          borderWidth: 2, borderColor: theme.background,
        }}>
          <RollingNumber value={badge} style={{ color: '#fff', fontSize: 10, fontWeight: 'bold' }} />
        </View>
      )}
    </TouchableOpacity>
  );
};
