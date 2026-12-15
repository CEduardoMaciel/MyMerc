import React, { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, View, KeyboardAvoidingView, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, Easing } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../constants/ThemeContext';
import { ModalHeader } from './ModalHeader';

interface BottomSheetProps {
  visible: boolean;
  /** Chamado ao arrastar para baixo, tocar no fundo escurecido, tocar no ✕ ou no voltar do Android. */
  onClose: () => void;
  title?: string;
  /** Ícone do cabeçalho. Use 'arrow-back' para voltar a uma etapa anterior dentro do painel. */
  headerIcon?: 'close' | 'arrow-back';
  /** Ação do ícone do cabeçalho. Padrão: onClose. */
  onHeaderIconPress?: () => void;
  /** Lista longa: abre até a metade da tela e pode ser arrastado para cima até quase a tela toda. */
  expandable?: boolean;
  /** Painel expansível: parte da tela que ele ocupa ao abrir. Padrão: 0.55. */
  openRatio?: number;
  /** Botão voltar do Android. Padrão: onClose. Use para voltar a uma etapa anterior dentro do painel. */
  onBackPress?: () => void;
  children: ReactNode;
}

const OPEN_DURATION = 260;
const CLOSE_DURATION = 200;
const DRAG_CLOSE_DISTANCE = 100;
const DRAG_CLOSE_VELOCITY = 800;
const easing = Easing.out(Easing.cubic);

/**
 * Painel que sobe da borda inferior (RF05). Substitui os modais centralizados.
 *
 * `offset` é a distância do painel até a posição mais aberta:
 * - painel comum: 0 = aberto; a altura do conteúdo = fechado.
 * - painel expansível: 0 = quase tela toda; (máx − metade) = meia tela; máx = fechado.
 */
export const BottomSheet: React.FC<BottomSheetProps> = ({
  visible, onClose, title, headerIcon = 'close', onHeaderIconPress, expandable = false, openRatio = 0.55, onBackPress, children,
}) => {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { height: screenH } = useWindowDimensions();
  const [mounted, setMounted] = useState(visible);
  // Monta o Modal assim que o painel deve aparecer; a desmontagem espera a animação de saída.
  if (visible && !mounted) setMounted(true);
  const opening = useRef(false);

  const maxH = screenH - insets.top - 24;
  const halfH = Math.min(screenH * openRatio, maxH);
  const openOffset = expandable ? maxH - halfH : 0;

  const offset = useSharedValue(screenH);
  const contentH = useSharedValue(screenH);
  const dragStart = useSharedValue(0);

  useLayoutEffect(() => {
    if (visible) {
      if (expandable) {
        offset.set(maxH);
        offset.set(withTiming(openOffset, { duration: OPEN_DURATION, easing }));
      } else {
        // A abertura do painel comum começa em handleLayout, quando a altura do conteúdo é conhecida.
        opening.current = true;
        offset.set(screenH);
      }
    } else {
      const closed = expandable ? maxH : contentH.get();
      offset.set(withTiming(closed, { duration: CLOSE_DURATION }, finished => {
        if (finished) scheduleOnRN(setMounted, false);
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const handleLayout = (e: LayoutChangeEvent) => {
    if (expandable) return;
    const { height } = e.nativeEvent.layout;
    contentH.set(height);
    if (opening.current) {
      opening.current = false;
      offset.set(height);
      offset.set(withTiming(0, { duration: OPEN_DURATION, easing }));
    }
  };

  const pan = usePanGesture({
    onBegin: () => {
      'worklet';
      dragStart.set(offset.get());
    },
    onUpdate: e => {
      'worklet';
      offset.set(Math.max(0, dragStart.get() + e.translationY));
    },
    onDeactivate: e => {
      'worklet';
      const current = offset.get();
      const pastOpen = current - openOffset;
      if (pastOpen > DRAG_CLOSE_DISTANCE || (pastOpen > 0 && e.velocityY > DRAG_CLOSE_VELOCITY)) {
        scheduleOnRN(onClose);
        return;
      }
      if (expandable) {
        const goUp = e.velocityY < -DRAG_CLOSE_VELOCITY || (e.velocityY <= DRAG_CLOSE_VELOCITY && current < openOffset / 2);
        offset.set(withTiming(goUp ? 0 : openOffset, { duration: OPEN_DURATION, easing }));
      } else {
        offset.set(withTiming(0, { duration: OPEN_DURATION, easing }));
      }
    },
  });

  const sheetStyle = useAnimatedStyle(() => {
    const current = offset.get();
    if (!expandable) return { transform: [{ translateY: current }] };
    const visibleH = maxH - current;
    return {
      height: Math.max(visibleH, halfH),
      transform: [{ translateY: Math.max(0, halfH - visibleH) }],
    };
  });

  const backdropStyle = useAnimatedStyle(() => {
    const progress = expandable
      ? (maxH - offset.get()) / halfH
      : 1 - offset.get() / Math.max(contentH.get(), 1);
    return { opacity: Math.min(Math.max(progress, 0), 1) };
  });

  if (!mounted) return null;

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onBackPress ?? onClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: theme.backdrop }, backdropStyle]}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityRole="button" accessibilityLabel={title} />
        </Animated.View>

        <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end' }} pointerEvents="box-none">
          <Animated.View
            onLayout={handleLayout}
            style={[{
              maxHeight: maxH,
              backgroundColor: theme.surface,
              borderTopLeftRadius: 20, borderTopRightRadius: 20,
              paddingHorizontal: 16, paddingBottom: 16 + insets.bottom,
              elevation: 12,
            }, sheetStyle]}
          >
            <GestureDetector gesture={pan}>
              <View style={{ paddingTop: 8 }} accessible={false}>
                <View style={{ alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: theme.handle, marginBottom: 12 }} />
                {title !== undefined && (
                  <ModalHeader title={title} closeIcon={headerIcon} onClose={onHeaderIconPress ?? onClose} />
                )}
              </View>
            </GestureDetector>
            <View style={expandable ? { flex: 1 } : { flexShrink: 1 }}>{children}</View>
          </Animated.View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
};
