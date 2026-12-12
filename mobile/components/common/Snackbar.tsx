import React from 'react';
import { Text, StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useAppTheme } from '../../constants/ThemeContext';
import type { SnackbarState } from '../../hooks/useUndo';
import { IconButton } from './IconButton';

interface SnackbarProps {
  snackbar: SnackbarState | null;
  style?: StyleProp<ViewStyle>;
}

/**
 * Aviso temporário no rodapé, com uma ação opcional (Desfazer, Mudar).
 * A ação é um ícone, como todo botão do app; o texto fica no accessibilityLabel.
 */
export const Snackbar: React.FC<SnackbarProps> = ({ snackbar, style }) => {
  const theme = useAppTheme();
  if (!snackbar) return null;

  return (
    <Animated.View
      key={snackbar.id}
      entering={FadeInDown.duration(180)}
      exiting={FadeOutDown.duration(150)}
      accessibilityLiveRegion="polite"
      style={[{
        flexDirection: 'row', alignItems: 'center', gap: 8,
        minHeight: 48, paddingLeft: 16, paddingRight: snackbar.action ? 6 : 16, paddingVertical: 6,
        borderRadius: 10, backgroundColor: theme.snackbarBg, elevation: 4,
      }, style]}
    >
      <Text style={{ flex: 1, color: theme.snackbarText, fontSize: 14 }} numberOfLines={2}>{snackbar.message}</Text>
      {snackbar.action && (
        <IconButton
          icon={snackbar.action.icon}
          variant="ghost"
          size="sm"
          color={theme.snackbarAction}
          accessibilityLabel={snackbar.action.accessibilityLabel}
          onPress={snackbar.action.onPress}
        />
      )}
    </Animated.View>
  );
};
