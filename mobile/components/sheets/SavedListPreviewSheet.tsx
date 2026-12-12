import React, { useState } from 'react';
import { View } from 'react-native';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import type { SavedPurchase } from '../../services/storageService';
import { BottomSheet } from '../common/BottomSheet';
import { IconButton } from '../common/IconButton';
import { ItemPreviewList } from './ItemPreviewList';
import { shareList } from '../../services/share';

interface SavedListPreviewSheetProps {
  /** Lista aberta. Null fecha o painel. */
  list: SavedPurchase | null;
  onLoad: (list: SavedPurchase) => void;
  /** Sem esta função (ex.: lista do mês montada pelo app), não há lixeira. */
  onDelete?: (list: SavedPurchase) => void;
  onClose: () => void;
}

/**
 * Prévia de uma lista salva (RF05), aberta pelo banner da tela inicial.
 * Usar troca a lista atual e excluir apaga a lista salva; os dois com Desfazer.
 */
export const SavedListPreviewSheet: React.FC<SavedListPreviewSheetProps> = ({ list, onLoad, onDelete, onClose }) => {
  const theme = useAppTheme();
  // Mantém a última lista na tela durante a animação de fechamento.
  const [shown, setShown] = useState<SavedPurchase | null>(list);
  if (list && list !== shown) setShown(list);

  return (
    <BottomSheet visible={list !== null} onClose={onClose} expandable title={shown?.name ?? ''}>
      {shown && (
        <View style={{ flex: 1 }}>
          <ItemPreviewList items={shown.items} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
            {onDelete ? (
              <IconButton
                icon="delete-outline"
                color={theme.cancelBtn}
                accessibilityLabel={APP_STRINGS.savedLists.delete(shown.name)}
                onPress={() => onDelete(shown)}
              />
            ) : <View />}
            <View style={{ flex: 1 }} />
            <IconButton
              icon="share"
              color={theme.buttonBlue}
              accessibilityLabel={APP_STRINGS.savedLists.share(shown.name)}
              onPress={() => shareList(shown.items, shown.name)}
              style={{ marginRight: 12 }}
            />
            <IconButton
              icon="playlist-add-check"
              variant="filled"
              size="lg"
              accessibilityLabel={APP_STRINGS.buttons.useList}
              onPress={() => onLoad(shown)}
            />
          </View>
        </View>
      )}
    </BottomSheet>
  );
};
