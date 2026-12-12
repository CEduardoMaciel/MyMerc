import React from 'react';
import { Modal, View, Text, FlatList, StyleSheet } from 'react-native';
import { formatDecimal } from '../../app/utils';
import { Item } from '../../constants/constants'; 
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { IconButton, ModalHeader } from '../common';

interface PreviewSavedListModalProps {
  visible: boolean;
  previewData: { name: string; items: Item[] } | null;
  onLoadList?: (items: Item[]) => void;
  onCancel: () => void;
}

export const PreviewSavedListModal: React.FC<PreviewSavedListModalProps> = ({
  visible,
  previewData,
  onLoadList,
  onCancel,
}) => {
  const theme = useAppTheme();

  if (!previewData) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={localStyles.modalOverlay}>
        <View style={[localStyles.modalContent, { maxHeight: '60%', width: '80%', padding: 15, backgroundColor: theme.modalBg }]}>
          <ModalHeader title={previewData.name} onClose={onCancel} closeIcon="arrow-back" titleStyle={{ fontSize: 18 }} />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingBottom: 5, borderBottomWidth: 1, borderBottomColor: theme.border, marginBottom: 5 }}>
            <Text style={{ fontWeight: 'bold', color: theme.title, flex: 1 }}>Produtos</Text>
            <Text style={{ fontWeight: 'bold', color: theme.title }}>Quantidades</Text>
          </View>

          <FlatList
            data={previewData.items}
            keyExtractor={item => item.id}
            style={{ width: '100%', marginBottom: 15 }}
            renderItem={({ item }) => (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                <Text style={{ color: theme.text, fontSize: 14, flex: 1 }}>{item.name}</Text>
                <Text style={{ color: theme.text, fontSize: 14, fontWeight: 'bold' }}>{formatDecimal(item.quantidade)}</Text>
              </View>
            )}
          />

          {onLoadList && (
            <IconButton icon="playlist-add-check" variant="filled" size="lg" accessibilityLabel={APP_STRINGS.buttons.useList} onPress={() => onLoadList(previewData.items)} style={{ alignSelf: 'flex-end' }} />
          )}
        </View>
      </View>
    </Modal>
  );
};

const localStyles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', padding: 20, borderRadius: 10, width: '85%', alignItems: 'center' },
});