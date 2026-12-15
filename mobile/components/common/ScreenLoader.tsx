import React, { useEffect, useLayoutEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, {
  Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';

const FADE_MS = 220;
const PULSE_MS = 550;

/**
 * Logo do MyMerc cobrindo a tela enquanto ela carrega (ver useScreenCover).
 * Deve ser o último filho da tela. Desenhado com as cores do tema, como o ícone do app.
 */
export const ScreenLoader: React.FC<{ visible: boolean }> = ({ visible }) => {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(visible ? 1 : 0);
  const scale = useSharedValue(1);

  // Cobre na hora; só a saída é gradual.
  useLayoutEffect(() => {
    opacity.set(visible ? 1 : withTiming(0, { duration: FADE_MS }));
  }, [visible, opacity]);

  useEffect(() => {
    if (!visible || reduceMotion) return;
    scale.set(withRepeat(withTiming(1.08, { duration: PULSE_MS, easing: Easing.inOut(Easing.quad) }), -1, true));
    return () => {
      cancelAnimation(scale);
      scale.set(withTiming(1, { duration: FADE_MS }));
    };
  }, [visible, reduceMotion, scale]);

  const coverStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  const logoStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Animated.View
      accessible={visible}
      accessibilityLabel={APP_STRINGS.loading}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'yes' : 'no-hide-descendants'}
      style={[styles.cover, { backgroundColor: theme.background, pointerEvents: visible ? 'auto' : 'none' }, coverStyle]}
    >
      <Animated.View style={[styles.logo, logoStyle]}>
        <MaterialIcons name="shopping-cart" size={150} color={theme.accent} style={styles.cart} />
        <Text style={[styles.name, { color: theme.logo }]}>MyMerc</Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', zIndex: 100, elevation: 100 },
  logo: { width: 180, height: 160, alignItems: 'center', justifyContent: 'center' },
  cart: { position: 'absolute', opacity: 0.3 },
  name: { fontSize: 40, fontWeight: '900', letterSpacing: -2 },
});
