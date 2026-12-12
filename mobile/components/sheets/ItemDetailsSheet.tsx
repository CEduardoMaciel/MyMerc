import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { UNIDADES, type Grupo, type Item, type Unidade } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { BottomSheet } from '../common/BottomSheet';
import { Chip } from '../common/Chip';
import { IconButton } from '../common/IconButton';
import { QuantityStepper } from '../common/QuantityStepper';
import { CategoryGrid } from './CategoryGrid';
import type { ItemDetailsChanges } from '../../utils/listOps';


interface ItemDetailsSheetProps {
  /** Item atual (lido da lista, para refletir o controle de quantidade na hora). Null fecha o painel. */
  item: Item | null;
  onClose: () => void;
  isDark: boolean;
  onIncrement: (item: Item) => void;
  onDecrement: (item: Item) => void;
  onSetQuantity: (item: Item, q: number) => void;
  /** Confirma nome, unidade e categoria. */
  onSave: (item: Item, changes: ItemDetailsChanges) => void;
  onDelete: (item: Item) => void;
}

const Label = ({ children }: { children: string }) => {
  const theme = useAppTheme();
  return <Text style={{ fontSize: 13, fontWeight: '700', color: theme.subtitle, marginBottom: 8, marginTop: 16 }}>{children}</Text>;
};

/** Formulário do painel. Montado de novo a cada item (key), para começar com os valores dele. */
const DetailsForm = ({ item, isDark, onIncrement, onDecrement, onSetQuantity, onSave, onDelete }: Omit<ItemDetailsSheetProps, 'item' | 'onClose'> & { item: Item }) => {
  const theme = useAppTheme();
  const [name, setName] = useState(item.name);
  const [unidade, setUnidade] = useState<Unidade>(item.unidade);
  const [grupo, setGrupo] = useState<Grupo>(item.grupo);

  return (
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <TextInput
        value={name}
        onChangeText={setName}
        maxLength={60}
        accessibilityLabel={APP_STRINGS.details.name}
        placeholderTextColor={isDark ? '#858585' : '#999'}
        style={{
          fontSize: 18, fontWeight: '700', color: theme.text, backgroundColor: theme.inputBg,
          borderWidth: 1, borderColor: theme.inputBorder, borderRadius: 10, paddingHorizontal: 12, height: 48,
        }}
      />

      <Label>{APP_STRINGS.details.quantity}</Label>
      {/* O controle de quantidade salva na hora (RF05, regra 7). */}
      <QuantityStepper
        quantidade={item.quantidade}
        unidade={item.unidade}
        itemName={item.name}
        onIncrement={() => onIncrement(item)}
        onDecrement={() => onDecrement(item)}
        onSetQuantity={q => onSetQuantity(item, q)}
      />

      <Label>{APP_STRINGS.details.unit}</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {UNIDADES.map(u => <Chip key={u} label={u} selected={u === unidade} onPress={() => setUnidade(u)} />)}
      </View>

      <Label>{APP_STRINGS.details.category}</Label>
      <CategoryGrid selected={grupo} onSelect={setGrupo} />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
        <IconButton icon="delete-outline" color={theme.cancelBtn} accessibilityLabel={APP_STRINGS.buttons.deleteItem(item.name)} onPress={() => onDelete(item)} />
        <IconButton
          icon="check"
          variant="filled"
          size="lg"
          accessibilityLabel={APP_STRINGS.buttons.save}
          disabled={!name.trim()}
          onPress={() => onSave(item, { name: name.trim().replace(/\s+/g, ' '), unidade, grupo })}
        />
      </View>
    </ScrollView>
  );
};

/**
 * Painel de detalhes do item (RF04/RF05): nome, quantidade, unidade e categoria editáveis, e Excluir.
 * Fechar sem confirmar descarta nome, unidade e categoria; a quantidade já foi salva.
 */
export const ItemDetailsSheet: React.FC<ItemDetailsSheetProps> = ({ item, onClose, ...rest }) => {
  // Mantém o último item na tela durante a animação de fechamento.
  const [shown, setShown] = useState<Item | null>(item);
  if (item && item !== shown) setShown(item);
  return (
    <BottomSheet visible={item !== null} onClose={onClose} title={APP_STRINGS.sheets.itemDetails}>
      {shown && <DetailsForm key={shown.id} item={shown} {...rest} />}
    </BottomSheet>
  );
};
