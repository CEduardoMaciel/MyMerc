import React from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { createStyles } from '../../app/(tabs)/style';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { IconButton, ModalHeader } from '../common';

interface ExtraItemModalProps {
  visible: boolean;
  input: string;
  quantity: string;
  onClose: () => void;
  onAdd: () => void;
  onChangeInput: (val: string) => void;
  onChangeQuantity: (val: string) => void;
  showSuggestions: boolean;
  suggestions: { item: string; grupo: string }[];
  onSelectSuggestion: (item: string) => void;
  onBlurInput: () => void;
}

export const ExtraItemModal = ({ visible, input, quantity, onClose, onAdd, onChangeInput, onChangeQuantity, showSuggestions, suggestions, onSelectSuggestion, onBlurInput }: ExtraItemModalProps) => {
    const theme = useAppTheme();
    const styles = createStyles(theme);
    const isDark = theme.background !== '#fff';
    const suggestionsList = Array.isArray(suggestions) ? suggestions : [];

    return (
    <Modal visible={visible} transparent animationType="slide">
    <View style={localStyles.modalOverlay}>
      <View style={[localStyles.modalContent, { backgroundColor: theme.modalBg, width: '85%' }]}>
        <ModalHeader title="Adicionar Item Extra" onClose={onClose} />
        <Text style={{ fontSize: 12, color: theme.subtitle, marginBottom: 15, alignSelf: 'flex-start' }}>
          Este item é temporário e não afeta sua lista original.
        </Text>
        <View style={{ width: '100%', zIndex: 12 }}>
          <TextInput
            style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
            placeholder="Nome do produto"
            value={input}
            onChangeText={onChangeInput}
            placeholderTextColor={isDark ? '#858585' : '#999'}
          />
          {showSuggestions && suggestionsList.length > 0 && input.trim() !== '' && (
            <View style={[styles.suggestionBox, { position: 'absolute', top: 50, left: 0, right: 0, backgroundColor: theme.surface, borderColor: theme.inputBorder, zIndex: 13, elevation: 5 }]}>
              {suggestionsList.map(({ item }) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.suggestionItem, { borderBottomColor: theme.cardBorder }]}
                  onPress={() => onSelectSuggestion(item)}>
                  <Text style={{ color: theme.text }}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
        <TextInput
          style={[styles.input, { width: '100%', marginTop: 10, backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
          placeholder="Quantidade"
          value={quantity}
          onChangeText={onChangeQuantity}
          keyboardType="numeric"
          onFocus={onBlurInput}
          placeholderTextColor={isDark ? '#858585' : '#999'}
        />
        <IconButton icon="add" variant="filled" size="lg" accessibilityLabel={APP_STRINGS.buttons.add} onPress={onAdd} style={{ alignSelf: 'flex-end', marginTop: 4 }} />
      </View>
    </View>
  </Modal>
); };

const localStyles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', padding: 20, borderRadius: 10, width: '80%', alignItems: 'center' },
});