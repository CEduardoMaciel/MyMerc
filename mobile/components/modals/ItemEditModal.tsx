import React from 'react';
import { Modal, View, Text, TextInput, StyleSheet } from 'react-native';
import { createStyles } from '../../app/(tabs)/style';
import { Item } from '../../constants/constants'; 
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { IconButton, ModalHeader } from '../common';

interface ItemEditModalProps {
  visible: boolean;
  editingItem: Item | null;
  editQuantity: string;
  setEditQuantity: (qty: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

export const ItemEditModal: React.FC<ItemEditModalProps> = ({
  visible,
  editingItem,
  editQuantity,
  setEditQuantity,
  onSave,
  onCancel,
}) => {
  const theme = useAppTheme();
  const styles = createStyles(theme);
  const isDark = theme.background !== '#fff';

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={localStyles.modalOverlay}>
        <View style={[localStyles.modalContent, { backgroundColor: theme.modalBg }]}>
          <ModalHeader title="Editar Item" onClose={onCancel} />
          <Text style={{ marginBottom: 15, fontSize: 16, color: theme.text }}>{editingItem?.name}</Text>
          <TextInput
            style={[styles.input, { width: '100%' }]}
            value={editQuantity}
            onChangeText={setEditQuantity}
            placeholder="Nova quantidade"
            placeholderTextColor={isDark ? '#888' : '#999'}
            keyboardType="numeric"
            autoFocus
          />
          <IconButton icon="check" variant="filled" size="lg" accessibilityLabel={APP_STRINGS.buttons.save} onPress={onSave} style={{ alignSelf: 'flex-end', marginTop: 4 }} />
        </View>
      </View>
    </Modal>
  );
};

const localStyles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', padding: 20, borderRadius: 10, width: '85%', alignItems: 'center' },
});