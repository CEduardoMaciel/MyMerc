import React, { useRef, useState, type ReactNode } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import ReanimatedSwipeable, { SwipeDirection, type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

export interface SwipeAction {
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
  /** Chamado quando a linha é solta depois da metade. */
  onTrigger: () => void;
  /** Mantém a linha aberta depois de acionar (ex.: o item sai da lista). Padrão: volta ao lugar. */
  keepOpen?: boolean;
}

interface SwipeableRowProps {
  children: ReactNode;
  /** Ação ao deslizar para a direita (aparece à esquerda). */
  onSwipeRight?: SwipeAction;
  /** Ação ao deslizar para a esquerda (aparece à direita). */
  onSwipeLeft?: SwipeAction;
}

const ActionBackground = ({ action, width, align }: { action: SwipeAction; width: number; align: 'flex-start' | 'flex-end' }) => (
  <View style={{ width, backgroundColor: action.color, justifyContent: 'center', alignItems: align, paddingHorizontal: 24 }}>
    <MaterialIcons name={action.icon} size={26} color="#fff" />
  </View>
);

/**
 * Linha com gestos de deslizar (RF04/RF06). O fundo colorido ocupa a largura da linha,
 * então a ação só dispara quando a linha é solta depois da metade.
 * Todo gesto precisa de um caminho alternativo visível na tela.
 */
export const SwipeableRow: React.FC<SwipeableRowProps> = ({ children, onSwipeRight, onSwipeLeft }) => {
  const ref = useRef<SwipeableMethods>(null);
  const [width, setWidth] = useState(0);

  const handleLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const handleOpen = (direction: SwipeDirection.LEFT | SwipeDirection.RIGHT) => {
    const action = direction === SwipeDirection.RIGHT ? onSwipeRight : onSwipeLeft;
    if (!action) return;
    action.onTrigger();
    if (!action.keepOpen) ref.current?.close();
  };

  return (
    <View onLayout={handleLayout}>
      <ReanimatedSwipeable
        ref={ref}
        friction={1.2}
        overshootLeft={false}
        overshootRight={false}
        onSwipeableOpen={handleOpen}
        renderLeftActions={onSwipeRight && width > 0 ? () => <ActionBackground action={onSwipeRight} width={width} align="flex-start" /> : undefined}
        renderRightActions={onSwipeLeft && width > 0 ? () => <ActionBackground action={onSwipeLeft} width={width} align="flex-end" /> : undefined}
      >
        {children}
      </ReanimatedSwipeable>
    </View>
  );
};
