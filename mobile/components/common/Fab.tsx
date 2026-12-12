import React from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { IconButton } from './IconButton';

interface FabProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  accessibilityLabel: string;
  onPress: () => void;
  visible: boolean;
  disabled?: boolean;
  /** Distância da borda inferior da área onde ele flutua. */
  bottom: number;
}

/**
 * Botão flutuante da ação principal da tela (RF04/RF06): círculo verde no canto inferior direito.
 * Some enquanto o teclado está aberto, para não competir com o botão de enviar.
 */
export const Fab: React.FC<FabProps> = ({ icon, accessibilityLabel, onPress, visible, disabled, bottom }) => {
  if (!visible) return null;
  return (
    <Animated.View
      entering={ZoomIn.duration(160)}
      exiting={ZoomOut.duration(120)}
      style={{ position: 'absolute', right: 16, bottom, elevation: 6, borderRadius: 30 }}
    >
      <IconButton
        icon={icon}
        variant="filled"
        size="lg"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        disabled={disabled}
        style={{ width: 60, height: 60, borderRadius: 30 }}
      />
    </Animated.View>
  );
};
