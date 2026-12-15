import React, { useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';

export interface SwipeAction {
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
  /** Chamado quando a linha é solta depois do ponto de acionar. */
  onTrigger: () => void;
  /** Mantém a linha aberta depois de acionar (ex.: o item sai da lista). Padrão: volta ao lugar. */
  keepOpen?: boolean;
}

/** Quanto o dedo anda para o lado antes de a linha se mexer. */
const DRAG_START_DISTANCE = 36;
/** Se antes disso o dedo andar isto na vertical, é rolagem: a linha não se mexe mais até soltar. */
const SCROLL_DISTANCE = 12;
/** Parte da largura que a linha precisa andar para acionar. Só a distância conta: um gesto rápido e curto não aciona. */
const TRIGGER_RATIO = 0.4;
const SETTLE_MS = 180;

interface SwipeableRowProps {
  children: ReactNode;
  /** Ação ao deslizar para a direita (aparece à esquerda). */
  onSwipeRight?: SwipeAction;
  /** Ação ao deslizar para a esquerda (aparece à direita). */
  onSwipeLeft?: SwipeAction;
}

/**
 * Linha com gestos de deslizar (RF04/RF06). O fundo colorido ocupa a largura da linha.
 * Não usa o ReanimatedSwipeable porque ele não desiste do gesto quando o dedo anda na vertical,
 * e a linha ia para o lado enquanto a pessoa rolava a lista.
 * Todo gesto precisa de um caminho alternativo na tela.
 */
export const SwipeableRow: React.FC<SwipeableRowProps> = ({ children, onSwipeRight, onSwipeLeft }) => {
  const x = useSharedValue(0);
  const dragStart = useSharedValue(0);
  const width = useSharedValue(0);
  const triggered = useSharedValue(false);
  const [measured, setMeasured] = useState(false);

  const canRight = !!onSwipeRight;
  const canLeft = !!onSwipeLeft;
  const rightStaysOpen = !!onSwipeRight?.keepOpen;
  const leftStaysOpen = !!onSwipeLeft?.keepOpen;

  const handleLayout = (e: LayoutChangeEvent) => {
    width.set(e.nativeEvent.layout.width);
    setMeasured(true);
  };

  const trigger = (toRight: boolean) => (toRight ? onSwipeRight : onSwipeLeft)?.onTrigger();

  const pan = usePanGesture({
    enabled: measured,
    activeOffsetX: [-DRAG_START_DISTANCE, DRAG_START_DISTANCE],
    failOffsetY: [-SCROLL_DISTANCE, SCROLL_DISTANCE],
    maxPointers: 1,
    onActivate: e => {
      'worklet';
      triggered.set(false);
      // Desconta o que o dedo já andou, para a linha sair do lugar sem pulo.
      dragStart.set(e.translationX);
    },
    onUpdate: e => {
      'worklet';
      const next = e.translationX - dragStart.get();
      x.set(Math.min(canRight ? width.get() : 0, Math.max(canLeft ? -width.get() : 0, next)));
    },
    onDeactivate: e => {
      'worklet';
      const current = x.get();
      if (e.canceled || Math.abs(current) < width.get() * TRIGGER_RATIO) return;
      const toRight = current > 0;
      triggered.set(true);
      const staysOpen = toRight ? rightStaysOpen : leftStaysOpen;
      x.set(withTiming(staysOpen ? Math.sign(current) * width.get() : 0, { duration: SETTLE_MS }));
      scheduleOnRN(trigger, toRight);
    },
    onFinalize: () => {
      'worklet';
      // Solta antes do ponto de acionar, ou gesto interrompido: volta ao lugar.
      if (!triggered.get() && x.get() !== 0) x.set(withTiming(0, { duration: SETTLE_MS }));
    },
  });

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const rightStyle = useAnimatedStyle(() => ({ opacity: x.get() > 0 ? 1 : 0 }));
  const leftStyle = useAnimatedStyle(() => ({ opacity: x.get() < 0 ? 1 : 0 }));

  return (
    <GestureDetector gesture={pan}>
      <View onLayout={handleLayout} collapsable={false} style={{ overflow: 'hidden' }}>
        {onSwipeRight && (
          <Animated.View style={[styles.background, { backgroundColor: onSwipeRight.color, alignItems: 'flex-start' }, rightStyle]}>
            <MaterialIcons name={onSwipeRight.icon} size={26} color="#fff" />
          </Animated.View>
        )}
        {onSwipeLeft && (
          <Animated.View style={[styles.background, { backgroundColor: onSwipeLeft.color, alignItems: 'flex-end' }, leftStyle]}>
            <MaterialIcons name={onSwipeLeft.icon} size={26} color="#fff" />
          </Animated.View>
        )}
        <Animated.View style={rowStyle}>{children}</Animated.View>
      </View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  background: { ...StyleSheet.absoluteFill, justifyContent: 'center', paddingHorizontal: 24, pointerEvents: 'none' },
});
