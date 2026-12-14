import React, { useEffect } from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { ZoomIn, ZoomOut, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { IconButton } from './IconButton';

interface FabProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  accessibilityLabel: string;
  onPress: () => void;
  visible: boolean;
  disabled?: boolean;
  /** Quando passa a ser true, o botão pulsa uma vez para chamar atenção (ex.: todos os itens resolvidos, RF06). */
  pulse?: boolean;
}

/**
 * Botão da ação principal da tela (RF04/RF06): círculo verde no fim da barra de entrada, ao lado do enviar.
 * Não flutua sobre a lista, para não cobrir os itens. Some enquanto o teclado está aberto, para o campo ter espaço.
 */
export const Fab: React.FC<FabProps> = ({ icon, accessibilityLabel, onPress, visible, disabled, pulse = false }) => {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!pulse) return;
    scale.set(withSequence(withTiming(1.18, { duration: 180 }), withTiming(1, { duration: 220 })));
  }, [pulse, scale]);

  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  if (!visible) return null;
  return (
    <Animated.View
      entering={ZoomIn.duration(160)}
      exiting={ZoomOut.duration(120)}
      style={{ borderRadius: 26 }}
    >
      <Animated.View style={pulseStyle}>
        <IconButton
          icon={icon}
          variant="filled"
          size="lg"
          accessibilityLabel={accessibilityLabel}
          onPress={onPress}
          disabled={disabled}
        />
      </Animated.View>
    </Animated.View>
  );
};
