import React, { useState } from 'react';
import { View, Text } from 'react-native';
import type { Item } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { draftPreview } from '../../utils/draftList';
import { BottomSheet } from '../common/BottomSheet';
import { IconButton } from '../common/IconButton';

interface DraftListSheetProps {
  /** Itens que ficaram da última vez. Null fecha o painel. */
  items: Item[] | null;
  /** Também chamado ao fechar o painel sem escolher: só a lixeira apaga. */
  onKeep: () => void;
  onDiscard: () => void;
}

/** Ao abrir o app com itens da última vez: pergunta se a pessoa quer continuar aquela lista. */
export const DraftListSheet: React.FC<DraftListSheetProps> = ({ items, onKeep, onDiscard }) => {
  const theme = useAppTheme();
  // Mantém o texto durante a animação de saída.
  const [shown, setShown] = useState<Item[]>(items ?? []);
  if (items && items !== shown) setShown(items);

  return (
    <BottomSheet visible={items !== null} onClose={onKeep} title={APP_STRINGS.draft.title}>
      <View>
        <Text style={{ fontSize: 16, color: theme.text }}>{APP_STRINGS.draft.items(shown.length, draftPreview(shown))}</Text>
        <Text style={{ fontSize: 14, color: theme.subtitle, marginTop: 8 }}>{APP_STRINGS.draft.hint}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 }}>
          <IconButton icon="delete-outline" size="lg" color={theme.cancelBtn} accessibilityLabel={APP_STRINGS.draft.discard} onPress={onDiscard} />
          <IconButton icon="check" variant="filled" size="lg" accessibilityLabel={APP_STRINGS.draft.keep} onPress={onKeep} />
        </View>
      </View>
    </BottomSheet>
  );
};
