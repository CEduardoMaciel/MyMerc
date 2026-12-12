import React, { useEffect } from 'react';
import Animated, {
  Easing, ZoomIn, ZoomOut, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue,
  withDelay, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';
import { useAppTheme } from '../../../constants/ThemeContext';
import { APP_STRINGS } from '../../../constants/strings';
import { IconButton } from '../../common/IconButton';

/** Intervalo entre os balanços do ícone. */
const SWING_EVERY_MS = 4000;

/**
 * Botão pequeno à direita da saudação, só quando há banners dispensados escondidos.
 * O número mostra quantos voltam; de tempos em tempos o ícone balança para trás, como quem "desfaz".
 */
export const RestoreBannersButton: React.FC<{ count: number; onPress: () => void }> = ({ count, onPress }) => {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion();
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    rotation.set(withRepeat(
      withSequence(
        withDelay(SWING_EVERY_MS, withTiming(-30, { duration: 180, easing: Easing.out(Easing.quad) })),
        withTiming(12, { duration: 160 }),
        withTiming(0, { duration: 180, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
    ));
    return () => cancelAnimation(rotation);
  }, [reduceMotion, rotation]);

  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.get()}deg` }] }));

  return (
    <Animated.View entering={reduceMotion ? undefined : ZoomIn.duration(250)} exiting={reduceMotion ? undefined : ZoomOut.duration(200)} style={spin}>
      <IconButton
        icon="restore"
        size="sm"
        variant="ghost"
        color={theme.logo}
        badge={count}
        accessibilityLabel={APP_STRINGS.banners.restoreLabel(count)}
        onPress={onPress}
      />
    </Animated.View>
  );
};
