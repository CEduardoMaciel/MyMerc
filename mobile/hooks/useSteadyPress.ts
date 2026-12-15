import { useCallback, useRef } from 'react';
import type { GestureResponderEvent } from 'react-native';
import { isSteadyTap, type TapPoint } from '../utils/steadyTap';

const pointOf = (e: GestureResponderEvent): TapPoint => ({ x: e.nativeEvent?.pageX, y: e.nativeEvent?.pageY });

/**
 * Toque que só vale se o dedo ficou parado. Um arrasto curto que começa e termina na mesma linha
 * (tentativa de rolar) seria tratado como toque pelo React Native.
 */
export const useSteadyPress = (onPress: (e: GestureResponderEvent) => void) => {
  const start = useRef<TapPoint | null>(null);
  return {
    onPressIn: useCallback((e: GestureResponderEvent) => { start.current = pointOf(e); }, []),
    onPress: useCallback((e: GestureResponderEvent) => {
      const from = start.current;
      start.current = null;
      if (isSteadyTap(from, pointOf(e))) onPress(e);
    }, [onPress]),
  };
};
