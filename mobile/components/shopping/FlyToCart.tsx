import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useAppTheme } from '../../constants/ThemeContext';

export interface Point {
  x: number;
  y: number;
}

export interface Flight {
  id: number;
  from: Point;
}

const DOT = 26;
const DURATION = 560;

const FlyingDot = ({ flight, to, onArrive }: { flight: Flight; to: Point; onArrive: (id: number) => void }) => {
  const theme = useAppTheme();
  const progressX = useSharedValue(0);
  const progressY = useSharedValue(0);

  useEffect(() => {
    progressX.set(withTiming(1, { duration: DURATION, easing: Easing.inOut(Easing.quad) }));
    // O "back" faz o item subir num arco, como se fosse jogado no carrinho.
    progressY.set(withTiming(1, { duration: DURATION, easing: Easing.in(Easing.back(1.6)) }, finished => {
      'worklet';
      if (finished) scheduleOnRN(onArrive, flight.id);
    }));
  }, [progressX, progressY, flight.id, onArrive]);

  const style = useAnimatedStyle(() => {
    const px = progressX.get();
    const py = progressY.get();
    return {
      transform: [
        { translateX: flight.from.x + (to.x - flight.from.x) * px - DOT / 2 },
        { translateY: flight.from.y + (to.y - flight.from.y) * py - DOT / 2 },
        { scale: 1 - 0.45 * px },
      ],
      opacity: px > 0.92 ? (1 - px) * 12 : 1,
    };
  });

  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center', elevation: 4 }, style]}>
      <MaterialIcons name="check" size={18} color="#fff" />
    </Animated.View>
  );
};

/**
 * Camada do modo compras onde o item marcado "voa" da linha até o carrinho do topo (RF06, retorno visual).
 * Fica por cima da tela, sem receber toques.
 */
export const FlyToCart: React.FC<{ flights: Flight[]; to: Point | null; onArrive: (id: number) => void }> = ({ flights, to, onArrive }) => {
  if (!to || flights.length === 0) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {flights.map(f => <FlyingDot key={f.id} flight={f} to={to} onArrive={onArrive} />)}
    </View>
  );
};
