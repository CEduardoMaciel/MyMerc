import React, { useState } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { GRUPOS, groupColors, groupIcons } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import type { SavedPurchase } from '../../services/storageService';
import { BottomSheet } from '../common/BottomSheet';
import { SavedListPreview } from './SavedListPreviewSheet';
import type { Reminder } from '../../utils/reminders';

interface SavedListsSheetProps {
  visible: boolean;
  lists: SavedPurchase[];
  onLoad: (list: SavedPurchase) => void;
  onDelete: (list: SavedPurchase) => void;
  onChangeReminder: (list: SavedPurchase, reminder: Reminder | null) => void;
  onClose: () => void;
}

const MAX_GROUP_ICONS = 6;

/**
 * Painel aberto pelo banner "Suas listas salvas": uma linha por lista, com nome, total e categorias.
 * Tocar numa lista mostra os itens no mesmo painel, com seta de voltar (RF05), e as ações usar, compartilhar e excluir.
 */
export const SavedListsSheet: React.FC<SavedListsSheetProps> = ({ visible, lists, onLoad, onDelete, onChangeReminder, onClose }) => {
  const theme = useAppTheme();
  const [preview, setPreview] = useState<SavedPurchase | null>(null);

  const close = () => { setPreview(null); onClose(); };
  const back = () => setPreview(null);
  const load = (list: SavedPurchase) => { close(); onLoad(list); };
  // Excluir volta para as listas; se era a última, fecha o painel.
  const remove = (list: SavedPurchase) => {
    onDelete(list);
    if (lists.length <= 1) close(); else back();
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={close}
      expandable
      title={preview ? preview.name : APP_STRINGS.savedLists.bannersTitle}
      headerIcon={preview ? 'arrow-back' : 'close'}
      onHeaderIconPress={preview ? back : close}
      onBackPress={preview ? back : close}
    >
      {preview ? (
        <SavedListPreview key={preview.name} list={lists.find(l => l.name === preview.name) ?? preview} onLoad={load} onDelete={remove} onChangeReminder={onChangeReminder} />
      ) : (
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.subtitle, marginBottom: 8 }}>{APP_STRINGS.savedLists.sheetDescription}</Text>
          <FlatList
            data={lists}
            keyExtractor={l => l.name}
            style={{ flex: 1 }}
            renderItem={({ item }) => {
              const groups = GRUPOS.filter(g => item.items.some(i => i.grupo === g));
              return (
                <Pressable
                  onPress={() => setPreview(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`${APP_STRINGS.savedLists.open(item.name)}, ${APP_STRINGS.savedLists.itemCount(item.items.length)}`}
                  style={({ pressed }) => ({
                    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 10,
                    borderBottomWidth: 1, borderBottomColor: theme.border, opacity: pressed ? 0.6 : 1,
                  })}
                >
                  <MaterialIcons name="receipt-long" size={24} color={theme.buttonBlue} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: theme.text }} numberOfLines={1}>{item.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      <Text style={{ fontSize: 13, color: theme.subtitle }}>{APP_STRINGS.savedLists.itemCount(item.items.length)}</Text>
                      {groups.slice(0, MAX_GROUP_ICONS).map(g => <MaterialIcons key={g} name={groupIcons[g]} size={14} color={groupColors[g]} />)}
                      {groups.length > MAX_GROUP_ICONS && <Text style={{ fontSize: 12, color: theme.subtitle }}>+{groups.length - MAX_GROUP_ICONS}</Text>}
                    </View>
                  </View>
                  <MaterialIcons name="chevron-right" size={24} color={theme.subtitle} />
                </Pressable>
              );
            }}
          />
        </View>
      )}
    </BottomSheet>
  );
};
