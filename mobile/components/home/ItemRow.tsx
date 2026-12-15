import React, { memo } from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import type { Item } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { HOLD_TO_EDIT_MS } from '../common/IconButton';
import { QuantityStepper } from '../common/QuantityStepper';
import { SwipeableRow } from '../common/SwipeableRow';
import { haptics } from '../../services/haptics';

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
 * Deslizar para a esquerda exclui; para a direita (ou segurar o nome) abre os detalhes.
 * Tocar no nome ou no número não faz nada nem muda de aparência: quem rola a lista apoiando o dedo num item não abre a edição sem querer.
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
          <Pressable
            style={{ flex: 1, paddingVertical: 10 }}
            delayLongPress={HOLD_TO_EDIT_MS}
            onLongPress={() => { haptics.light(); onOpenDetails(item); }}
            accessibilityRole="button"
            accessibilityLabel={item.name}
            accessibilityHint={APP_STRINGS.buttons.itemDetails(item.name)}
            accessibilityActions={[{ name: 'activate' }, { name: 'longpress' }]}
            onAccessibilityAction={() => onOpenDetails(item)}
          >
            <Text style={{ fontSize: 16, color: theme.text }} numberOfLines={2}>{item.name}</Text>
          </Pressable>
          <QuantityStepper
            quantidade={item.quantidade}
            unidade={item.unidade}
            itemName={item.name}
            holdToType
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
