import React, { useEffect, useRef } from 'react';
import { View, Text, type ViewInstance } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import type { ShoppingProgress } from '../../utils/shoppingSession';
import { IconButton } from '../common/IconButton';
import { RollingNumber } from '../common/RollingNumber';
import type { Point } from './FlyToCart';

interface ShoppingTopBarProps {
  progress: ShoppingProgress;
  onExit: () => void;
  onShowNotFound: () => void;
  onMenu: () => void;
  /** Informa o centro do carrinho na tela, destino do item que voa ao ser marcado. */
  onCartPosition?: (p: Point) => void;
  /** Muda a cada item que chega ao carrinho: o carrinho dá um pulinho. */
  bumpKey?: number;
}

/**
 * Topo do modo compras (RF06): ✕ para voltar sem perder nada, a barra de progresso com
 * "X de Y no carrinho", o relógio de Comprar depois e o menu ⋯.
 * A barra conta comprados e deixados para depois; o texto conta só os comprados.
 */
export const ShoppingTopBar: React.FC<ShoppingTopBarProps> = ({ progress, onExit, onShowNotFound, onMenu, onCartPosition, bumpKey = 0 }) => {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const fraction = progress.total > 0 ? progress.resolved / progress.total : 0;
  const fill = useSharedValue(fraction);

  useEffect(() => {
    fill.set(withTiming(fraction, { duration: 250 }));
  }, [fraction, fill]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.get() * 100}%` }));

  const cartRef = useRef<ViewInstance>(null);
  const cartScale = useSharedValue(1);
  useEffect(() => {
    if (bumpKey === 0) return;
    cartScale.set(withSequence(withTiming(1.35, { duration: 110 }), withSpring(1, { damping: 7, stiffness: 240 })));
  }, [bumpKey, cartScale]);
  const cartStyle = useAnimatedStyle(() => ({ transform: [{ scale: cartScale.get() }] }));

  const measureCart = () => {
    cartRef.current?.measureInWindow((x, y, w, h) => onCartPosition?.({ x: x + w / 2, y: y + h / 2 }));
  };
  const label = APP_STRINGS.shopping.progress(progress.inCart, progress.total);

  return (
    <View style={{ paddingTop: insets.top + 4, paddingHorizontal: 12, paddingBottom: 8, backgroundColor: theme.background, borderBottomWidth: 1, borderBottomColor: theme.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 4 }}>
        <IconButton icon="close" variant="ghost" color={theme.subtitle} accessibilityLabel={APP_STRINGS.shopping.exit} onPress={onExit} />
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 4 }} accessible accessibilityLabel={label}>
          <Animated.View ref={cartRef} onLayout={measureCart} style={cartStyle}>
            <MaterialIcons name="shopping-cart" size={22} color={theme.accent} />
          </Animated.View>
          <RollingNumber value={progress.inCart} style={{ fontSize: 16, fontWeight: '800', color: theme.title }} />
          <Text style={{ flexShrink: 1, fontSize: 16, fontWeight: '700', color: theme.title }} numberOfLines={1}>
            {APP_STRINGS.shopping.progressRest(progress.total)}
          </Text>
        </View>
        <IconButton
          icon="watch-later"
          variant="ghost"
          color={theme.orange}
          badge={progress.notFound}
          accessibilityLabel={APP_STRINGS.buttons.notPurchased}
          onPress={onShowNotFound}
        />
        <IconButton icon="more-vert" variant="ghost" color={theme.subtitle} accessibilityLabel={APP_STRINGS.buttons.more} onPress={onMenu} />
      </View>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: progress.total, now: progress.resolved }}
        style={{ height: 6, borderRadius: 3, backgroundColor: theme.border, overflow: 'hidden', marginHorizontal: 4, marginTop: 4 }}
      >
        <Animated.View style={[{ height: '100%', borderRadius: 3, backgroundColor: theme.accent }, fillStyle]} />
      </View>
    </View>
  );
};
