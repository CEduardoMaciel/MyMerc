import React, { useState } from 'react';
import { View } from 'react-native';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import type { SavedPurchase } from '../../services/storageService';
import { BottomSheet } from '../common/BottomSheet';
import { IconButton } from '../common/IconButton';
import { ItemPreviewList } from './ItemPreviewList';
import { shareList } from '../../services/share';
import { useAuthAndDataLoading } from '../../hooks/useAuthAndDataLoading';
import type { Reminder } from '../../utils/reminders';
import { ReminderPicker } from '../common/ReminderPicker';

interface SavedListPreviewSheetProps {
  /** Lista aberta. Null fecha o painel. */
  list: SavedPurchase | null;
  onLoad: (list: SavedPurchase) => void;
  /** Sem esta função (ex.: lista do mês montada pelo app), não há lixeira. */
  onDelete?: (list: SavedPurchase) => void;
  /** Muda o lembrete da lista. Sem esta função (ex.: lista do mês), não há sino. */
  onChangeReminder?: (list: SavedPurchase, reminder: Reminder | null) => void;
  onClose: () => void;
}

interface SavedListPreviewProps {
  list: SavedPurchase;
  onLoad: (list: SavedPurchase) => void;
  /** Sem esta função (ex.: lista do mês montada pelo app), não há lixeira. */
  onDelete?: (list: SavedPurchase) => void;
  onChangeReminder?: (list: SavedPurchase, reminder: Reminder | null) => void;
}

/**
 * Itens de uma lista salva com as ações: excluir, lembrete, compartilhar e usar.
 * O sino abre, no lugar dos itens, a escolha do lembrete. Também usado dentro do painel de listas salvas.
 */
export const SavedListPreview: React.FC<SavedListPreviewProps> = ({ list, onLoad, onDelete, onChangeReminder }) => {
  const theme = useAppTheme();
  const { settings } = useAuthAndDataLoading();
  const [editingReminder, setEditingReminder] = useState(false);
  return (
    <View style={{ flex: 1 }}>
      {editingReminder && onChangeReminder ? (
        <View style={{ flex: 1 }}>
          <ReminderPicker value={list.reminder ?? null} onChange={r => onChangeReminder(list, r)} hour={settings.notifications.hour} />
        </View>
      ) : (
        <ItemPreviewList items={list.items} />
      )}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
        {onDelete ? (
          <IconButton
            icon="delete-outline"
            color={theme.cancelBtn}
            accessibilityLabel={APP_STRINGS.savedLists.delete(list.name)}
            onPress={() => onDelete(list)}
          />
        ) : <View />}
        <View style={{ flex: 1 }} />
        {onChangeReminder && (
          <IconButton
            icon={list.reminder ? 'notifications-active' : 'notifications-none'}
            variant={editingReminder ? 'filled' : 'tonal'}
            color={theme.orange}
            accessibilityLabel={APP_STRINGS.reminder.edit(list.name)}
            onPress={() => setEditingReminder(v => !v)}
            style={{ marginRight: 12 }}
          />
        )}
        <IconButton
          icon="share"
          color={theme.buttonBlue}
          accessibilityLabel={APP_STRINGS.savedLists.share(list.name)}
          onPress={() => shareList(list.items, list.name)}
          style={{ marginRight: 12 }}
        />
        <IconButton
          icon="playlist-add-check"
          variant="filled"
          size="lg"
          accessibilityLabel={APP_STRINGS.buttons.useList}
          onPress={() => onLoad(list)}
        />
      </View>
    </View>
  );
};

/**
 * Prévia de uma lista avulsa, como a lista do mês montada pelo app, aberta pelo banner da tela inicial.
 * As listas salvas pela pessoa abrem a prévia dentro do painel de listas salvas (SavedListsSheet).
 * Usar troca a lista atual e excluir apaga a lista salva; os dois com Desfazer.
 */
export const SavedListPreviewSheet: React.FC<SavedListPreviewSheetProps> = ({ list, onLoad, onDelete, onChangeReminder, onClose }) => {
  // Mantém a última lista na tela durante a animação de fechamento.
  const [shown, setShown] = useState<SavedPurchase | null>(list);
  if (list && list !== shown) setShown(list);

  return (
    <BottomSheet visible={list !== null} onClose={onClose} expandable title={shown?.name ?? ''}>
      {shown && <SavedListPreview key={shown.name} list={shown} onLoad={onLoad} onDelete={onDelete} onChangeReminder={onChangeReminder} />}
    </BottomSheet>
  );
};
