import React from 'react';
import { Modal, View, Text, FlatList, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAppTheme } from '../../constants/ThemeContext';
import { createStyles } from '../../app/(tabs)/style';
import { QuickListItemRow } from '../QuickListItemRow';
import { QuickList } from '../../constants/constants';

interface QuickListsModalProps {
  visible: boolean;
  quickLists: QuickList[];
  onClose: () => void;
  onPreview: (item: QuickList) => void;
  onLoad: (item: QuickList) => void;
  onDelete: (id: string) => void;
  getExpirationInfo: (item: QuickList) => { text: string; isExpired: boolean } | null;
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
            renderItem={({ item }) => (
              <QuickListItemRow 
                item={item} 
                theme={theme} 
                exp={getExpirationInfo(item)} 
                onPreview={onPreview} 
                onLoad={onLoad} 
                onDelete={onDelete} 
              />
            )}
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