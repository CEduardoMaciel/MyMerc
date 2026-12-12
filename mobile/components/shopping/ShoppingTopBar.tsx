import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import type { ShoppingProgress } from '../../utils/shoppingSession';
import { IconButton } from '../common/IconButton';
import { Logo } from '../logo';

interface ShoppingTopBarProps {
  progress: ShoppingProgress;
  onExit: () => void;
  onShowNotFound: () => void;
  onMenu: () => void;
}

/**
 * Topo do modo compras (RF06): ✕ para voltar sem perder nada, o logo, a cesta de não encontrados e o menu ⋯;
 * embaixo, "X de Y no carrinho" e a barra de progresso.
 * A barra conta comprados e não encontrados; o texto conta só os comprados.
 */
export const ShoppingTopBar: React.FC<ShoppingTopBarProps> = ({ progress, onExit, onShowNotFound, onMenu }) => {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const fraction = progress.total > 0 ? progress.resolved / progress.total : 0;
  const fill = useSharedValue(fraction);

  useEffect(() => {
    fill.set(withTiming(fraction, { duration: 250 }));
  }, [fraction, fill]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.get() * 100}%` }));
  const label = APP_STRINGS.shopping.progress(progress.inCart, progress.total);

  return (
    <View style={{ paddingTop: insets.top + 4, paddingHorizontal: 12, paddingBottom: 8, backgroundColor: theme.background, borderBottomWidth: 1, borderBottomColor: theme.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 4 }}>
        <IconButton icon="close" variant="ghost" color={theme.subtitle} accessibilityLabel={APP_STRINGS.shopping.exit} onPress={onExit} />
        <Logo />
        <View style={{ flex: 1 }} />
        <IconButton
          icon="shopping-basket"
          variant="ghost"
          color={theme.orange}
          badge={progress.notFound}
          accessibilityLabel={APP_STRINGS.buttons.notPurchased}
          onPress={onShowNotFound}
        />
        <IconButton icon="more-vert" variant="ghost" color={theme.subtitle} accessibilityLabel={APP_STRINGS.buttons.more} onPress={onMenu} />
      </View>
      <Text style={{ fontSize: 15, fontWeight: '700', color: theme.title, marginHorizontal: 4, marginTop: 2 }} numberOfLines={1}>{label}</Text>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: progress.total, now: progress.resolved }}
        style={{ height: 6, borderRadius: 3, backgroundColor: theme.border, overflow: 'hidden', marginHorizontal: 4, marginTop: 6 }}
      >
        <Animated.View style={[{ height: '100%', borderRadius: 3, backgroundColor: theme.accent }, fillStyle]} />
      </View>
    </View>
  );
};
