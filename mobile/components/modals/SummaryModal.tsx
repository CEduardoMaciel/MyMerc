import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, FlatList } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { createStyles } from '../../app/(tabs)/style';
import { formatDecimal } from '../../app/utils';
import { Item, SummaryData } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { SummaryItemRow } from '../SummaryItemRow';
import { localStyles } from './SummaryModal.styles';

interface SummaryModalProps {
  visible: boolean;
  summary: SummaryData | null;
  onClose: () => void;
  onGoHome: () => void;
  onSaveQuickList: () => Promise<boolean>;
}

export const SummaryModal: React.FC<SummaryModalProps> = ({
  visible,
  summary,
  onClose,
  onGoHome,
  onSaveQuickList,
}) => {
  if (!summary) return null;
  const [viewingList, setViewingList] = useState<{ title: string; items: Item[] } | null>(null);
  const theme = useAppTheme();
  const styles = createStyles(theme);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={localStyles.modalOverlay}>
        <View style={[localStyles.modalContent, { backgroundColor: theme.modalBg, maxHeight: '80%' }]}>
          <Text style={[styles.title, { fontSize: 24, fontWeight: '900', letterSpacing: -1 }]}>
            {viewingList ? viewingList.title : "Resumo das Compras"}
          </Text>

          {viewingList ? (
            <View style={{ width: '100%', flexShrink: 1 }}>
              <FlatList
                data={viewingList.items}
                keyExtractor={(item) => item.id}
                style={{ marginBottom: 15 }}
                renderItem={({ item }) => <SummaryItemRow item={item} theme={theme} />}
              />
              <TouchableOpacity style={[localStyles.actionButton, { backgroundColor: '#2196F3' }]} onPress={() => setViewingList(null)}>
                <MaterialIcons name="arrow-back" size={24} color="white" />
                <Text style={localStyles.actionButtonText}>Voltar</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={[localStyles.statsContainer, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                <View style={localStyles.statRow}>
                  <Text style={[localStyles.statLabel, { color: theme.text }]}>Total de itens:</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={[localStyles.statValue, { color: theme.text }]}>{summary.totalItems}</Text>
                    <TouchableOpacity onPress={() => setViewingList({ title: 'Total de Itens', items: summary.allItemsList })} style={[localStyles.iconButton, { backgroundColor: theme.buttonBlue }]}>
                      <MaterialIcons name="visibility" size={16} color="white" />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={localStyles.statRow}>
                  <Text style={[localStyles.statLabel, { color: theme.text }]}>Comprados:</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={[localStyles.statValue, { color: '#4CAF50' }]}>{summary.confirmedItems}</Text>
                    <TouchableOpacity onPress={() => setViewingList({ title: 'Itens Comprados', items: summary.confirmedItemsList })} style={[localStyles.iconButton, { backgroundColor: theme.accent }]}>
                      <MaterialIcons name="visibility" size={16} color="white" />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={localStyles.statRow}>
                  <Text style={[localStyles.statLabel, { color: theme.text }]}>Não comprados:</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={[localStyles.statValue, { color: '#FF9800' }]}>{summary.notPurchasedItemsCount}</Text>
                    {summary.notPurchasedItemsCount > 0 && (
                      <TouchableOpacity onPress={async () => { const success = await onSaveQuickList(); if (success) onGoHome(); }} style={{ backgroundColor: '#EF6C00', padding: 4, borderRadius: 6 }}>
                        <MaterialIcons name="flash-on" size={16} color="white" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
                <View style={[localStyles.statRow, { borderBottomWidth: 0 }]}>
                  <Text style={[localStyles.statLabel, { color: theme.text }]}>Restantes:</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={[localStyles.statValue, { color: theme.secondaryText }]}>{summary.remainingItems}</Text>
                    <TouchableOpacity onPress={() => setViewingList({ title: 'Itens Restantes', items: summary.remainingItemsList })} style={[localStyles.iconButton, { backgroundColor: theme.subtitle }]}>
                      <MaterialIcons name="visibility" size={16} color="white" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
              <TouchableOpacity style={[localStyles.actionButton, { backgroundColor: theme.buttonBlue, width: '100%' }]} onPress={onGoHome}>
                <MaterialIcons name="refresh" size={24} color="white" />
                <Text style={localStyles.actionButtonText}>Reiniciar</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};