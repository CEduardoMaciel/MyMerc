import React, { memo } from 'react';
import { View, Text, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import type { Item } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { useSteadyPress } from '../../hooks/useSteadyPress';
import { formatQuantityWithUnit } from '../../utils/text';
import { HOLD_TO_EDIT_MS } from '../common/IconButton';
import { SwipeableRow } from '../common/SwipeableRow';
import type { Point } from './FlyToCart';

interface ShoppingRowProps {
  item: Item;
  /** `from` é o ponto do toque na tela, de onde o item voa até o carrinho. */
  onToggle: (item: Item, from?: Point) => void;
  onOpenDetails: (item: Item) => void;
  onNotFound: (item: Item) => void;
  onDeleteExtra: (item: Item) => void;
}

/**
 * Linha do modo compras (RF06): a linha inteira é o alvo do toque, sem botões por item.
 * Tocar marca ou desmarca. Tocar e segurar, ou deslizar para a direita, abre os detalhes.
 * Deslizar para a esquerda manda para Comprar depois (ou exclui, num item extra).
 */
export const ShoppingRow = memo(({ item, onToggle, onOpenDetails, onNotFound, onDeleteExtra }: ShoppingRowProps) => {
  const theme = useAppTheme();
  // Arrasto curto para rolar não marca nem desmarca o item.
  const press = useSteadyPress(e => onToggle(item, { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }));
  const checked = item.status === 'confirmed';

  const leftAction = item.isTemp
    ? { icon: 'delete' as const, color: theme.cancelBtn, onTrigger: () => onDeleteExtra(item), keepOpen: true }
    : { icon: 'watch-later' as const, color: theme.orange, onTrigger: () => onNotFound(item), keepOpen: true };

  return (
    <Animated.View entering={FadeIn.duration(200)}>
      <SwipeableRow
        onSwipeRight={{ icon: 'edit', color: theme.buttonBlue, onTrigger: () => onOpenDetails(item) }}
        onSwipeLeft={leftAction}
      >
        <Pressable
          {...press}
          delayLongPress={HOLD_TO_EDIT_MS}
          onLongPress={() => onOpenDetails(item)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          accessibilityLabel={checked ? APP_STRINGS.shopping.untoggleItem(item.name) : APP_STRINGS.shopping.toggleItem(item.name)}
          accessibilityHint={APP_STRINGS.shopping.rowHint}
          style={({ pressed }) => ({
            flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 16, paddingVertical: 12,
            backgroundColor: pressed ? theme.border : theme.background,
            borderBottomWidth: 1, borderBottomColor: theme.border,
          })}
        >
          <MaterialIcons
            name={checked ? 'check-circle' : 'radio-button-unchecked'}
            size={26}
            color={checked ? theme.accent : theme.subtitle}
          />
          <View style={{ flex: 1, opacity: checked ? 0.55 : 1 }}>
            <Text
              numberOfLines={2}
              style={{ fontSize: 17, color: theme.text, textDecorationLine: checked ? 'line-through' : 'none' }}
            >
              {item.isTemp ? '★ ' : ''}{item.name}
            </Text>
          </View>
          <Text style={{ fontSize: 15, fontWeight: '600', color: theme.subtitle, opacity: checked ? 0.55 : 1 }}>
            {formatQuantityWithUnit(item.quantidade, item.unidade)}
          </Text>
        </Pressable>
      </SwipeableRow>
    </Animated.View>
  );
});
ShoppingRow.displayName = 'ShoppingRow';
