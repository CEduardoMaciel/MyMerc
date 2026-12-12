import React, { useState } from 'react';
import { Modal, View, Text, FlatList } from 'react-native';
import { Item, SummaryData } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { SummaryItemRow } from '../SummaryItemRow';
import { localStyles } from './SummaryModal.styles';
import { APP_STRINGS } from '../../constants/strings';
import { IconButton, ModalHeader } from '../common';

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
  const [viewingList, setViewingList] = useState<{ title: string; items: Item[] } | null>(null);
  const theme = useAppTheme();

  if (!summary) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={localStyles.modalOverlay}>
        <View style={[localStyles.modalContent, { backgroundColor: theme.modalBg, maxHeight: '80%' }]}>
          <ModalHeader
            title={viewingList ? viewingList.title : "Resumo das Compras"}
            onClose={viewingList ? () => setViewingList(null) : undefined}
            closeIcon="arrow-back"
          />

          {viewingList ? (
            <View style={{ width: '100%', flexShrink: 1 }}>
              <FlatList
                data={viewingList.items}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <SummaryItemRow item={item} theme={theme} />}
              />
            </View>
          ) : (
            <>
              <View style={[localStyles.statsContainer, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
                <View style={localStyles.statRow}>
                  <Text style={[localStyles.statLabel, { color: theme.text }]}>Total de itens:</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={[localStyles.statValue, { color: theme.text }]}>{summary.totalItems}</Text>
                    <IconButton icon="visibility" size="sm" color={theme.buttonBlue} accessibilityLabel={APP_STRINGS.buttons.viewItems} onPress={() => setViewingList({ title: 'Total de Itens', items: summary.allItemsList })} />
                  </View>
                </View>
                <View style={localStyles.statRow}>
                  <Text style={[localStyles.statLabel, { color: theme.text }]}>Comprados:</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={[localStyles.statValue, { color: '#4CAF50' }]}>{summary.confirmedItems}</Text>
                    <IconButton icon="visibility" size="sm" color={theme.accent} accessibilityLabel={APP_STRINGS.buttons.viewItems} onPress={() => setViewingList({ title: 'Itens Comprados', items: summary.confirmedItemsList })} />
                  </View>
                </View>
                <View style={localStyles.statRow}>
                  <Text style={[localStyles.statLabel, { color: theme.text }]}>Não comprados:</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={[localStyles.statValue, { color: '#FF9800' }]}>{summary.notPurchasedItemsCount}</Text>
                    {summary.notPurchasedItemsCount > 0 && (
                      <IconButton icon="flash-on" size="sm" color={theme.orange} accessibilityLabel={APP_STRINGS.buttons.generateQuickList} onPress={async () => { const success = await onSaveQuickList(); if (success) onGoHome(); }} />
                    )}
                  </View>
                </View>
                <View style={[localStyles.statRow, { borderBottomWidth: 0 }]}>
                  <Text style={[localStyles.statLabel, { color: theme.text }]}>Restantes:</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={[localStyles.statValue, { color: theme.secondaryText }]}>{summary.remainingItems}</Text>
                    <IconButton icon="visibility" size="sm" color={theme.subtitle} accessibilityLabel={APP_STRINGS.buttons.viewItems} onPress={() => setViewingList({ title: 'Itens Restantes', items: summary.remainingItemsList })} />
                  </View>
                </View>
              </View>
              <IconButton icon="refresh" variant="filled" size="lg" accessibilityLabel={APP_STRINGS.buttons.restart} onPress={onGoHome} style={{ alignSelf: 'flex-end' }} />
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};