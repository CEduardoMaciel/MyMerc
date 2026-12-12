import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import type { Unidade } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { isAtMinimum } from '../../utils/listOps';
import { toQuantityNumber } from '../../utils/normalizeItem';
import { formatQuantity } from '../../utils/text';
import { IconButton } from './IconButton';
import { RollingNumber } from './RollingNumber';

interface QuantityStepperProps {
  quantidade: number;
  unidade: Unidade;
  onIncrement: () => void;
  onDecrement: () => void;
  /** Valor digitado ao tocar no número (aceita vírgula). */
  onSetQuantity: (q: number) => void;
  /** Com quantidade mínima, o − vira lixeira e chama esta função. Sem ela, o − fica desabilitado. */
  onDelete?: () => void;
  itemName: string;
}

/**
 * Controle "− 2 un +" (RF04). Tocar no número abre o teclado numérico para valores como 1,5 ou 12.
 */
export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  quantidade, unidade, onIncrement, onDecrement, onSetQuantity, onDelete, itemName,
}) => {
  const theme = useAppTheme();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const atMin = isAtMinimum(quantidade);
  const showTrash = atMin && !!onDelete;

  const commit = () => {
    const value = toQuantityNumber(draft);
    if (value > 0) onSetQuantity(Math.round(value * 100) / 100);
    setEditing(false);
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <IconButton
        icon={showTrash ? 'delete-outline' : 'remove'}
        size="sm"
        color={showTrash ? theme.cancelBtn : theme.logo}
        accessibilityLabel={showTrash ? APP_STRINGS.buttons.deleteItem(itemName) : APP_STRINGS.buttons.decrease(itemName)}
        onPress={showTrash ? onDelete! : onDecrement}
        disabled={atMin && !onDelete}
      />
      {editing ? (
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={commit}
          onBlur={commit}
          keyboardType="decimal-pad"
          autoFocus
          selectTextOnFocus
          accessibilityLabel={APP_STRINGS.buttons.typeQuantity(itemName)}
          style={{
            minWidth: 56, height: 36, borderRadius: 8, paddingHorizontal: 6, textAlign: 'center',
            fontSize: 16, fontWeight: '700', color: theme.text, backgroundColor: theme.inputBg,
            borderWidth: 1, borderColor: theme.accent,
          }}
        />
      ) : (
        <TouchableOpacity
          onPress={() => { setDraft(formatQuantity(quantidade)); setEditing(true); }}
          accessibilityRole="button"
          accessibilityLabel={APP_STRINGS.buttons.typeQuantity(itemName)}
          hitSlop={6}
          style={{ minWidth: 56, alignItems: 'center' }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
            <RollingNumber value={quantidade} text={formatQuantity(quantidade)} bounce style={{ fontSize: 16, fontWeight: '700', color: theme.text }} />
            <Text style={{ fontSize: 13, fontWeight: '500', color: theme.subtitle }}>{unidade}</Text>
          </View>
        </TouchableOpacity>
      )}
      <IconButton
        icon="add"
        size="sm"
        accessibilityLabel={APP_STRINGS.buttons.increase(itemName)}
        onPress={onIncrement}
      />
    </View>
  );
};
