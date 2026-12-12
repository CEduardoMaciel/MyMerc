import React from 'react';
import { Modal, View, Text, TextInput, StyleSheet } from 'react-native';
import { createStyles } from '../../app/(tabs)/style';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { IconButton, ModalHeader } from '../common';

import { useAuthAndDataLoading } from '../../hooks/useAuthAndDataLoading';
interface SaveListModalProps {
  visible: boolean;
  saveName: string;
  setSaveName: (name: string) => void;
  savedPurchasesCount: number;
  onSave: () => void;
  onCancel: () => void;
}

export const SaveListModal: React.FC<SaveListModalProps> = ({
  visible,
  saveName,
  setSaveName,
  savedPurchasesCount,
  onSave,
  onCancel,
}) => {
  const theme = useAppTheme();
  const styles = createStyles(theme);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={localStyles.modalOverlay}>
        <View style={[localStyles.modalContent, { backgroundColor: theme.modalBg }]}>
          <ModalHeader title="Salvar Lista Atual" onClose={onCancel} />
          <Text style={{ marginBottom: 15, alignSelf: 'flex-start', color: theme.subtitle }}>Dê um nome para identificar esta compra futuramente.</Text>
          <TextInput
            style={[styles.input, { width: '100%' }]}
            value={saveName}
            onChangeText={setSaveName}
            placeholder="Ex: Lista 1"
            placeholderTextColor={theme.subtitle}
            autoFocus
          />
          <Text style={{ fontSize: 12, color: theme.subtitle, marginTop: 5 }}>
            {savedPurchasesCount}/5 listas salvas
          </Text>
          <IconButton icon="bookmark-add" variant="filled" size="lg" accessibilityLabel={APP_STRINGS.buttons.save} onPress={onSave} style={{ alignSelf: 'flex-end', marginTop: 15 }} />
        </View>
      </View>
    </Modal>
  );
};

const localStyles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', padding: 20, borderRadius: 10, width: '85%', alignItems: 'center' },
});