import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import type { QuickList } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { BottomSheet } from '../common/BottomSheet';
import { IconButton } from '../common/IconButton';
import { ItemPreviewList } from './ItemPreviewList';

interface QuickListsSheetProps {
  visible: boolean;
  quickLists: QuickList[];
  getExpirationInfo: (item: QuickList) => { text: string; isExpired: boolean } | null;
  onLoad: (item: QuickList) => void;
  onDelete: (item: QuickList) => void;
  onClose: () => void;
}

/**
 * Painel "Listagens rápidas" (RF05): itens não comprados em compras anteriores.
 * Usar uma listagem substitui a lista atual na hora, com Desfazer.
 */
export const QuickListsSheet: React.FC<QuickListsSheetProps> = ({ visible, quickLists, getExpirationInfo, onLoad, onDelete, onClose }) => {
  const theme = useAppTheme();
  const [preview, setPreview] = useState<QuickList | null>(null);

  const close = () => { setPreview(null); onClose(); };
  const back = () => setPreview(null);
  const load = (ql: QuickList) => { setPreview(null); onLoad(ql); };

  return (
    <BottomSheet
      visible={visible}
      onClose={close}
      expandable
      title={preview ? APP_STRINGS.quickLists.previewTitle(preview.date) : APP_STRINGS.sheets.quickLists}
      headerIcon={preview ? 'arrow-back' : 'close'}
      onHeaderIconPress={preview ? back : close}
      onBackPress={preview ? back : close}
    >
      {preview ? (
        <View style={{ flex: 1 }}>
          <ItemPreviewList items={preview.items} />
          <IconButton
            icon="playlist-add-check"
            variant="filled"
            size="lg"
            accessibilityLabel={APP_STRINGS.buttons.useList}
            onPress={() => load(preview)}
            style={{ alignSelf: 'flex-end', marginTop: 12 }}
          />
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.subtitle, marginBottom: 8 }}>{APP_STRINGS.quickLists.description}</Text>
          <FlatList
            data={quickLists}
            keyExtractor={ql => ql.id}
            style={{ flex: 1 }}
            renderItem={({ item }) => {
              const exp = getExpirationInfo(item);
              return (
                <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 60, borderBottomWidth: 1, borderBottomColor: theme.border, gap: 4 }}>
                  <TouchableOpacity
                    style={{ flex: 1, paddingVertical: 10 }}
                    onPress={() => setPreview(item)}
                    accessibilityRole="button"
                    accessibilityLabel={APP_STRINGS.quickLists.open(item.date)}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <Text style={{ fontWeight: '700', fontSize: 16, color: theme.text }}>{item.date}</Text>
                      {exp && (
                        <View style={{ backgroundColor: exp.isExpired ? theme.expiredBg : theme.notExpiredBg, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                          <Text style={{ fontSize: 10, color: exp.isExpired ? theme.expiredText : theme.notExpiredText, fontWeight: 'bold' }}>{exp.text}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={{ color: theme.subtitle, fontSize: 13 }}>{APP_STRINGS.quickLists.itemCount(item.items.length)}</Text>
                  </TouchableOpacity>
                  <IconButton icon="playlist-add-check" size="sm" color={theme.accent} accessibilityLabel={APP_STRINGS.buttons.useList} onPress={() => load(item)} />
                  <IconButton icon="delete-outline" variant="ghost" size="sm" color={theme.cancelBtn} accessibilityLabel={APP_STRINGS.quickLists.delete(item.date)} onPress={() => onDelete(item)} />
                </View>
              );
            }}
            ListEmptyComponent={<Text style={{ textAlign: 'center', padding: 20, color: theme.subtitle }}>{APP_STRINGS.quickLists.empty}</Text>}
          />
        </View>
      )}
    </BottomSheet>
  );
};
