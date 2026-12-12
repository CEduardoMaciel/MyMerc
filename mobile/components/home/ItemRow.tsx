import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import type { Item } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { QuantityStepper } from '../common/QuantityStepper';
import { SwipeableRow } from '../common/SwipeableRow';

interface ItemRowProps {
  item: Item;
  /** Item recém-adicionado: entra com uma animação curta. */
  animateIn: boolean;
  onOpenDetails: (item: Item) => void;
  onIncrement: (item: Item) => void;
  onDecrement: (item: Item) => void;
  onSetQuantity: (item: Item, q: number) => void;
  onDelete: (item: Item) => void;
}

/**
 * Linha do item na lista (RF04): nome à esquerda, controle de quantidade à direita.
 * Deslizar para a esquerda exclui; para a direita abre os detalhes. Tocar no nome também abre os detalhes.
 */
export const ItemRow = memo(({ item, animateIn, onOpenDetails, onIncrement, onDecrement, onSetQuantity, onDelete }: ItemRowProps) => {
  const theme = useAppTheme();
  return (
    <Animated.View entering={animateIn ? FadeInUp.duration(250) : undefined}>
      <SwipeableRow
        onSwipeRight={{ icon: 'edit', color: theme.buttonBlue, onTrigger: () => onOpenDetails(item) }}
        onSwipeLeft={{ icon: 'delete', color: theme.cancelBtn, onTrigger: () => onDelete(item), keepOpen: true }}
      >
        <View style={{
          flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingLeft: 16, paddingRight: 8,
          backgroundColor: theme.background, borderBottomWidth: 1, borderBottomColor: theme.border,
        }}>
          <TouchableOpacity
            style={{ flex: 1, paddingVertical: 10 }}
            onPress={() => onOpenDetails(item)}
            accessibilityRole="button"
            accessibilityLabel={APP_STRINGS.buttons.itemDetails(item.name)}
          >
            <Text style={{ fontSize: 16, color: theme.text }} numberOfLines={2}>{item.name}</Text>
          </TouchableOpacity>
          <QuantityStepper
            quantidade={item.quantidade}
            unidade={item.unidade}
            itemName={item.name}
            onIncrement={() => onIncrement(item)}
            onDecrement={() => onDecrement(item)}
            onSetQuantity={q => onSetQuantity(item, q)}
            onDelete={() => onDelete(item)}
          />
        </View>
      </SwipeableRow>
    </Animated.View>
  );
});
ItemRow.displayName = 'ItemRow';
