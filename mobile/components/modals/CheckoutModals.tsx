import React from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { createStyles } from '../../app/(tabs)/style';
import { Item } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';

interface EditQuantityModalProps {
  visible: boolean;
  item: Item | null;
  quantity: string;
  onClose: () => void;
  onSave: () => void;
  onChangeQuantity: (val: string) => void;
}

export const EditQuantityModal = ({ visible, item, quantity, onClose, onSave, onChangeQuantity }: EditQuantityModalProps) => {
  const theme = useAppTheme();
  const styles = createStyles(theme);
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={localStyles.modalOverlay}>
        <View style={[localStyles.modalContent, { backgroundColor: theme.modalBg }]}>
          <Text style={[styles.title, { fontSize: 24, fontWeight: '900', letterSpacing: -1 }]}>Editar Quantidade</Text>
          <Text style={{ marginBottom: 10, color: theme.text }}>{item?.name}</Text>
          <TextInput
            style={[styles.input, { width: '100%', backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
            value={quantity}
            onChangeText={onChangeQuantity}
            keyboardType="numeric"
            autoFocus
          />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 15 }}>
            <TouchableOpacity 
              style={[styles.addBtn, { flex: 1, backgroundColor: theme.cancelBtn }]} 
              onPress={onClose}
            >
              <Text style={styles.addBtnText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.addBtn, { flex: 1, backgroundColor: theme.accent }]} 
              onPress={onSave}
            >
              <Text style={styles.addBtnText}>Salvar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

interface SaveModalProps {
  visible: boolean;
  name: string;
  onClose: () => void;
  onSave: () => void;
  onChangeName: (val: string) => void;
}

export const SavePurchaseModal = ({ visible, name, onClose, onSave, onChangeName }: SaveModalProps) => {
  const theme = useAppTheme();
  const styles = createStyles(theme);
  const isDark = theme.background !== '#fff';
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={localStyles.modalOverlay}>
        <View style={[localStyles.modalContent, { backgroundColor: theme.modalBg }]}>
          <Text style={[styles.title, { fontSize: 22 }]}>Salvar Itens Comprados</Text>
          <Text style={{ marginBottom: 15, textAlign: 'center', color: theme.subtitle }}>
            Dê um nome para salvar apenas os itens que você marcou como comprados nesta lista.
          </Text>
          <TextInput
            style={[styles.input, { width: '100%', backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
            value={name}
            onChangeText={onChangeName}
            placeholder="Ex: Lista 1"
            placeholderTextColor={isDark ? '#858585' : '#999'}
            autoFocus
          />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 15 }}>
            <TouchableOpacity 
              style={[styles.addBtn, { flex: 1, backgroundColor: theme.buttonBlue }]} 
              onPress={onClose}
            >
              <Text style={styles.addBtnText}>Voltar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.addBtn, { flex: 1, backgroundColor: theme.accent }]} 
              onPress={onSave}
            >
              <Text style={styles.addBtnText}>Gravar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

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
        <Text style={[styles.title, { fontSize: 22, marginBottom: 10 }]}>Adicionar Item Extra</Text>
        <Text style={{ fontSize: 12, color: theme.subtitle, marginBottom: 15, textAlign: 'center' }}>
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
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 15, width: '100%' }}>
          <TouchableOpacity 
            style={[styles.addBtn, { flex: 1, backgroundColor: theme.cancelBtn }]} 
            onPress={onClose}
          >
            <Text style={styles.addBtnText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.addBtn, { flex: 1, backgroundColor: theme.accent }]} 
            onPress={onAdd}
          >
            <Text style={styles.addBtnText}>Adicionar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
); };

const localStyles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', padding: 20, borderRadius: 10, width: '80%', alignItems: 'center' },
});