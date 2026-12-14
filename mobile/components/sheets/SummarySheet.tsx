import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import type { Item, SummaryData } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { BottomSheet } from '../common/BottomSheet';
import { IconButton } from '../common/IconButton';
import { ItemPreviewList } from './ItemPreviewList';
import { sharePurchaseResult } from '../../services/share';

const StatusLine = ({ icon, color, text }: { icon: keyof typeof MaterialIcons.glyphMap; color: string; text: string }) => {
  const theme = useAppTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <MaterialIcons name={icon} size={18} color={color} />
      <Text style={{ fontSize: 14, color: theme.subtitle }}>{text}</Text>
    </View>
  );
};

interface SummarySheetProps {
  visible: boolean;
  summary: SummaryData | null;
  /** Gera a listagem rápida com os não comprados. Devolve true se gerou. */
  onSaveQuickList: () => Promise<boolean>;
  /** Abre o painel para salvar os itens comprados como uma lista. */
  onSavePurchase: () => void;
  /** Os itens comprados já foram salvos nesta compra. */
  purchaseSaved: boolean;
  /** A listagem rápida já foi gerada nesta compra. */
  quickListGenerated: boolean;
  /** Encerra a compra e volta para a lista. Só o botão de concluir chama esta função. */
  onFinish: () => void;
  /** Fecha o resumo e volta ao modo compras, sem encerrar nada. */
  onClose: () => void;
}

/**
 * Resumo da compra (RF05/RF06). As listas de itens abrem dentro do próprio painel.
 * Fechar (arrastar, tocar fora, voltar) só volta ao modo compras: a compra termina apenas pelo botão de concluir.
 */
export const SummarySheet: React.FC<SummarySheetProps> = ({
  visible, summary, onSaveQuickList, onSavePurchase, purchaseSaved, quickListGenerated, onFinish, onClose,
}) => {
  const theme = useAppTheme();
  const [viewing, setViewing] = useState<{ title: string; items: Item[] } | null>(null);
  if (!summary) return null;

  const back = () => setViewing(null);

  const rows: { label: string; value: number; color: string; items?: Item[]; title?: string }[] = [
    { label: APP_STRINGS.summary.total, value: summary.totalItems, color: theme.text, items: summary.allItemsList, title: APP_STRINGS.summary.totalTitle },
    { label: APP_STRINGS.summary.purchased, value: summary.confirmedItems, color: theme.accent, items: summary.confirmedItemsList, title: APP_STRINGS.summary.purchasedTitle },
    { label: APP_STRINGS.summary.notFound, value: summary.notPurchasedItemsCount, color: theme.orange, items: summary.notPurchasedItems, title: APP_STRINGS.summary.notFoundTitle },
    { label: APP_STRINGS.summary.remaining, value: summary.remainingItems, color: theme.subtitle, items: summary.remainingItemsList, title: APP_STRINGS.summary.remainingTitle },
  ];

  return (
    <BottomSheet
      visible={visible}
      onClose={() => { setViewing(null); onClose(); }}
      expandable
      title={viewing ? viewing.title : APP_STRINGS.sheets.summary}
      headerIcon={viewing ? 'arrow-back' : 'close'}
      onHeaderIconPress={viewing ? back : onClose}
      onBackPress={viewing ? back : onClose}
    >
      {viewing ? (
        <ItemPreviewList items={viewing.items} />
      ) : (
        <View style={{ flex: 1 }}>
          {rows.map(row => (
            <View key={row.label} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 52, borderBottomWidth: 1, borderBottomColor: theme.border, gap: 8 }}>
              <Text style={{ flex: 1, fontSize: 16, fontWeight: '600', color: theme.text }}>{row.label}</Text>
              <Text style={{ fontSize: 18, fontWeight: '900', color: row.color, minWidth: 32, textAlign: 'right' }}>{row.value}</Text>
              <IconButton
                icon="visibility"
                variant="ghost"
                size="sm"
                color={theme.buttonBlue}
                accessibilityLabel={APP_STRINGS.buttons.viewItems}
                disabled={!row.items || row.items.length === 0}
                onPress={() => setViewing({ title: row.title!, items: row.items! })}
              />
            </View>
          ))}

          {(purchaseSaved || quickListGenerated) && (
            <View style={{ marginTop: 14, gap: 6 }}>
              {purchaseSaved && <StatusLine icon="bookmark-added" color={theme.accent} text={APP_STRINGS.shopping.purchaseSavedBadge} />}
              {quickListGenerated && <StatusLine icon="flash-on" color={theme.orange} text={APP_STRINGS.shopping.quickListGenerated} />}
            </View>
          )}

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 20 }}>
            {summary.confirmedItems > 0 && (
              <IconButton
                icon="bookmark-add"
                color={theme.buttonBlue}
                accessibilityLabel={APP_STRINGS.shopping.savePurchased}
                disabled={purchaseSaved}
                onPress={onSavePurchase}
              />
            )}
            {summary.notPurchasedItemsCount > 0 && (
              <IconButton
                icon="flash-on"
                color={theme.orange}
                accessibilityLabel={APP_STRINGS.buttons.generateQuickList}
                disabled={quickListGenerated}
                onPress={onSaveQuickList}
              />
            )}
            <IconButton
              icon="share"
              color={theme.accent}
              accessibilityLabel={APP_STRINGS.shopping.shareResult}
              onPress={() => sharePurchaseResult({
                confirmed: summary.confirmedItemsList,
                notFound: summary.notPurchasedItems,
                pending: summary.remainingItemsList,
              })}
            />
            <View style={{ flex: 1 }} />
            <IconButton icon="done-all" variant="filled" size="lg" accessibilityLabel={APP_STRINGS.buttons.finish} onPress={onFinish} />
          </View>
        </View>
      )}
    </BottomSheet>
  );
};
