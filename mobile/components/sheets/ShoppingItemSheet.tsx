import React, { useState } from 'react';
import { View, Text } from 'react-native';
import type { Item } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { BottomSheet } from '../common/BottomSheet';
import { IconButton } from '../common/IconButton';
import { QuantityStepper } from '../common/QuantityStepper';

interface ShoppingItemSheetProps {
  /** Item atual (lido da lista, para refletir a quantidade na hora). Null fecha o painel. */
  item: Item | null;
  onClose: () => void;
  onIncrement: (item: Item) => void;
  onDecrement: (item: Item) => void;
  onSetQuantity: (item: Item, q: number) => void;
  /** Manda para os não encontrados (item da lista original). */
  onNotFound?: (item: Item) => void;
  /** Exclui (item extra). */
  onDelete?: (item: Item) => void;
}

/**
 * Detalhes de um item no modo compras (RF05/RF06): ajustar a quantidade (salva na hora)
 * e o caminho visível para "Não encontrei" ou excluir um item extra.
 */
export const ShoppingItemSheet: React.FC<ShoppingItemSheetProps> = ({
  item, onClose, onIncrement, onDecrement, onSetQuantity, onNotFound, onDelete,
}) => {
  const theme = useAppTheme();
  // Mantém o último item na tela durante a animação de fechamento.
  const [shown, setShown] = useState<Item | null>(item);
  if (item && item !== shown) setShown(item);

  return (
    <BottomSheet visible={item !== null} onClose={onClose} title={shown ? `${shown.isTemp ? '★ ' : ''}${shown.name}` : ''}>
      {shown && (
        <View>
          <Text style={{ fontSize: 13, fontWeight: '700', color: theme.subtitle, marginBottom: 8 }}>{APP_STRINGS.details.quantity}</Text>
          <QuantityStepper
            quantidade={shown.quantidade}
            unidade={shown.unidade}
            itemName={shown.name}
            onIncrement={() => onIncrement(shown)}
            onDecrement={() => onDecrement(shown)}
            onSetQuantity={q => onSetQuantity(shown, q)}
          />
          <View style={{ flexDirection: 'row', marginTop: 20 }}>
            {shown.isTemp && onDelete ? (
              <IconButton icon="delete-outline" color={theme.cancelBtn} accessibilityLabel={APP_STRINGS.buttons.deleteItem(shown.name)} onPress={() => onDelete(shown)} />
            ) : onNotFound ? (
              <IconButton icon="remove-shopping-cart" color={theme.orange} accessibilityLabel={APP_STRINGS.shopping.notFound(shown.name)} onPress={() => onNotFound(shown)} />
            ) : null}
          </View>
        </View>
      )}
    </BottomSheet>
  );
};
