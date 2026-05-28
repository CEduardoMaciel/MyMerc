import React from 'react';
import { Modal, View, Text, FlatList, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAppTheme } from '../../constants/ThemeContext';
import { createStyles } from '../../app/(tabs)/style';

interface QuickListsModalProps {
  visible: boolean;
  quickLists: any[];
  onClose: () => void;
  onPreview: (item: any) => void;
  onLoad: (item: any) => void;
  onDelete: (id: string) => void;
  getExpirationInfo: (item: any) => any;
}

export const QuickListsModal = ({ 
  visible, quickLists, onClose, onPreview, onLoad, onDelete, getExpirationInfo 
}: QuickListsModalProps) => {
  const theme = useAppTheme();
  const styles = createStyles(theme);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ backgroundColor: theme.modalBg, padding: 20, borderRadius: 20, width: '90%', maxHeight: '80%' }}>
          <Text style={[styles.title, { color: theme.orange, fontSize: 22 }]}>Listagens Rápidas</Text>
          <Text style={{ marginBottom: 15, color: theme.subtitle }}>Itens não comprados em sessões anteriores.</Text>
          
          <FlatList
            data={quickLists}
            keyExtractor={item => item.id}
            renderItem={({ item }) => {
              const exp = getExpirationInfo(item);
              return (
                <View style={{ padding: 15, borderBottomWidth: 1, borderBottomColor: theme.cardBorder, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <Text style={{ fontWeight: 'bold', fontSize: 16, color: theme.text }}>{item.date}</Text>
                      {exp && (
                        <View style={{ backgroundColor: exp.isExpired ? theme.expiredBg : theme.notExpiredBg, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                          <Text style={{ fontSize: 10, color: exp.isExpired ? theme.expiredText : theme.notExpiredText, fontWeight: 'bold' }}>{exp.text}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={{ color: theme.subtitle, fontSize: 12 }}>{item.items.length} produtos pendentes</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity onPress={() => onPreview(item)} style={{ padding: 5 }}>
                      <MaterialIcons name="visibility" size={28} color={theme.buttonBlue} />
                    </TouchableOpacity>
                    <TouchableOpacity style={{ padding: 5 }} onPress={() => onLoad(item)}>
                      <MaterialIcons name="add-task" size={28} color={theme.accent} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => onDelete(item.id)} style={{ padding: 5 }}>
                      <MaterialIcons name="delete-outline" size={28} color={theme.cancelBtn} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
            ListEmptyComponent={<Text style={{ textAlign: 'center', padding: 20, color: theme.subtitle }}>Nenhuma listagem rápida disponível.</Text>}
          />
          
          <TouchableOpacity
            style={[styles.addBtn, { marginTop: 15, backgroundColor: theme.cancelBtn, width: '100%' }]}
            onPress={onClose}
          >
            <Text style={styles.addBtnText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};